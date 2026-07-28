import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Linking from "expo-linking";
import * as SecureStore from "expo-secure-store";
import * as WebBrowser from "expo-web-browser";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Platform } from "react-native";

import { setAuthTokenGetter, setBaseUrl } from "@/lib/api-client";

const TOKEN_KEY = "gitbank_api_key";
const ID_KEY = "gitbank_github_id";
const LOGIN_KEY = "gitbank_github_login";

const storage = {
  getItem: (key: string) => (Platform.OS === "web" ? AsyncStorage.getItem(key) : SecureStore.getItemAsync(key)),
  setItem: (key: string, value: string) =>
    Platform.OS === "web" ? AsyncStorage.setItem(key, value) : SecureStore.setItemAsync(key, value),
  removeItem: (key: string) =>
    Platform.OS === "web" ? AsyncStorage.removeItem(key) : SecureStore.deleteItemAsync(key),
};

const domain = process.env.EXPO_PUBLIC_DOMAIN;
export const API_BASE_URL = domain ? `https://${domain}/api` : "/api";

setBaseUrl(API_BASE_URL);

type AuthState = {
  githubId: number | null;
  githubLogin: string | null;
  token: string | null;
  isLoading: boolean;
  isSigningIn: boolean;
  signInError: string | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [githubId, setGithubId] = useState<number | null>(null);
  const [githubLogin, setGithubLogin] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [storedToken, storedId, storedLogin] = await Promise.all([
        storage.getItem(TOKEN_KEY),
        storage.getItem(ID_KEY),
        storage.getItem(LOGIN_KEY),
      ]);
      if (storedToken) {
        setToken(storedToken);
        setGithubId(storedId ? Number(storedId) : null);
        setGithubLogin(storedLogin);
      }
      setIsLoading(false);
    })();
  }, []);

  useEffect(() => {
    setAuthTokenGetter(token ? () => token : null);
  }, [token]);

  const applySession = useCallback(async (key: string, id: string, login: string) => {
    await Promise.all([
      storage.setItem(TOKEN_KEY, key),
      storage.setItem(ID_KEY, id),
      storage.setItem(LOGIN_KEY, login),
    ]);
    setToken(key);
    setGithubId(id ? Number(id) : null);
    setGithubLogin(login);
  }, []);

  const signIn = useCallback(async () => {
    setIsSigningIn(true);
    setSignInError(null);
    try {
      const redirectUrl = Linking.createURL("auth-callback");
      const authUrl = `${API_BASE_URL}/auth/github?next=${encodeURIComponent("/api/auth/mobile-token")}`;
      const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);

      if (result.type !== "success" || !result.url) {
        return;
      }

      const parsed = Linking.parse(result.url);
      const key = parsed.queryParams?.["key"];
      const id = parsed.queryParams?.["githubId"];
      const login = parsed.queryParams?.["githubLogin"];

      if (parsed.queryParams?.["error"]) {
        setSignInError("Sign in failed. Please try again.");
        return;
      }

      if (typeof key === "string" && key) {
        await applySession(key, typeof id === "string" ? id : "", typeof login === "string" ? login : "");
      } else {
        setSignInError("Sign in did not complete. Please try again.");
      }
    } catch {
      setSignInError("Could not reach GitBranch. Check your connection and try again.");
    } finally {
      setIsSigningIn(false);
    }
  }, [applySession]);

  const signOut = useCallback(async () => {
    await Promise.all([
      storage.removeItem(TOKEN_KEY),
      storage.removeItem(ID_KEY),
      storage.removeItem(LOGIN_KEY),
    ]);
    setToken(null);
    setGithubId(null);
    setGithubLogin(null);
  }, []);

  const value = useMemo(
    () => ({ githubId, githubLogin, token, isLoading, isSigningIn, signInError, signIn, signOut }),
    [githubId, githubLogin, token, isLoading, isSigningIn, signInError, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
