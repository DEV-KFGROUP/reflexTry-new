"use client";

import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Settings } from "lucide-react";
import { afterNextPaint } from "@/lib/after-paint";
import { KEYBOARD_NAV_EVENTS } from "@/lib/keyboard-navigation";
import { TOAST_REQUEST_EVENT } from "@/lib/ui-events";
import { ProgressNotifications } from "./ProgressNotifications";

const Toaster = dynamic(() => import("./Toaster").then(module => module.Toaster), { ssr: false });
const SettingsPanel = dynamic(() => import("./SettingsPanel").then(module => module.SettingsPanel), { ssr: false });
const SoundInteractions = dynamic(() => import("./SoundInteractions").then(module => module.SoundInteractions), { ssr: false });

export function LazyLoadedComponents() {
  const [backgroundReady, setBackgroundReady] = useState(false);
  const [toasterReady, setToasterReady] = useState(false);
  const [settingsReady, setSettingsReady] = useState(false);
  const [initialOpen, setInitialOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const mounted = useRef(false);
  const wantedOpen = useRef(false);
  const onSettingsReady = useCallback(() => {
    mounted.current = true;
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancel: (() => void) | undefined;
    const request = () => {
      if (!cancel) cancel = afterNextPaint(() => setToasterReady(true));
    };
    window.addEventListener(TOAST_REQUEST_EVENT, request);
    return () => { cancel?.(); window.removeEventListener(TOAST_REQUEST_EVENT, request); };
  }, []);

  useEffect(() => {
    let pending: (() => void) | undefined;
    const toggle = () => {
      if (mounted.current) return; // The loaded panel owns subsequent commands.
      wantedOpen.current = !wantedOpen.current;
      setLoading(wantedOpen.current);
      setInitialOpen(wantedOpen.current);
      if (!pending) pending = afterNextPaint(() => setSettingsReady(true));
    };
    const close = () => {
      if (mounted.current) return;
      wantedOpen.current = false;
      setInitialOpen(false);
      setLoading(false);
    };
    window.addEventListener(KEYBOARD_NAV_EVENTS.SETTINGS_TOGGLE, toggle);
    window.addEventListener(KEYBOARD_NAV_EVENTS.SETTINGS_CLOSE, close);
    return () => {
      pending?.();
      window.removeEventListener(KEYBOARD_NAV_EVENTS.SETTINGS_TOGGLE, toggle);
      window.removeEventListener(KEYBOARD_NAV_EVENTS.SETTINGS_CLOSE, close);
    };
  }, []);

  useEffect(() => {
    let idleId: number | undefined;
    const timer = setTimeout(() => {
      const activate = () => startTransition(() => setBackgroundReady(true));
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(activate);
      } else activate();
    }, 5500);
    return () => {
      clearTimeout(timer);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
    };
  }, []);

  return <>
    <button type="button" onClick={() => window.dispatchEvent(new CustomEvent(KEYBOARD_NAV_EVENTS.SETTINGS_TOGGLE))}
      className="fixed bottom-6 right-6 z-40 rounded-full w-12 h-12 p-0 inline-flex items-center justify-center bg-white border border-[#DCD8CE] shadow-md hover:bg-[#F3F1EC]"
      aria-label="Open settings" aria-busy={loading} title="Settings (S)">
      <Settings className={`w-5 h-5 text-[#161614] ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
    </button>
    {settingsReady && <SettingsPanel initialOpen={initialOpen} hideLauncher onReady={onSettingsReady} />}
    <ProgressNotifications />
    {backgroundReady && <SoundInteractions />}
    {(backgroundReady || settingsReady || toasterReady) && <Toaster />}
  </>;
}
