declare module 'react' {
  export type ReactNode = unknown;
  export function useCallback<T extends (...args: never[]) => unknown>(callback: T, deps: unknown[]): T;
  export function useEffect(effect: () => void | (() => void), deps?: unknown[]): void;
  export function useMemo<T>(factory: () => T, deps: unknown[]): T;
  export function useRef<T>(initialValue: T): { current: T };
  export function useState<T>(initialValue: T | (() => T)): [T, (value: T | ((current: T) => T)) => void];
}

declare module 'react/jsx-runtime' {
  export const jsx: unknown;
  export const jsxs: unknown;
  export const Fragment: unknown;
}

declare namespace JSX {
  interface IntrinsicAttributes {
    key?: string | number;
  }
  interface IntrinsicElements {
    [elementName: string]: unknown;
  }
}

declare module 'react-native' {
  export const Platform: { OS: 'ios' | 'android' | 'web' | string };
  export const StyleSheet: { create<T extends Record<string, unknown>>(styles: T): T };
  type Component = (props: Record<string, unknown>) => unknown;
  export const Text: Component;
  export const View: Component;
  export const Pressable: Component;
  export const TextInput: Component;
  export const SafeAreaView: Component;
  export const ScrollView: Component;
  export function useWindowDimensions(): { width: number; height: number };
}

declare module 'expo-router' {
  export const Stack: (props: Record<string, unknown>) => unknown;
}

declare module 'expo-status-bar' {
  export const StatusBar: (props: Record<string, unknown>) => unknown;
}

declare module 'expo-speech' {
  export function speak(message: string, options?: { language?: string; rate?: number; pitch?: number }): void;
  export function isSpeakingAsync(): Promise<boolean>;
}

declare module '@react-native-async-storage/async-storage' {
  const AsyncStorage: {
    getItem(key: string): Promise<string | null>;
    setItem(key: string, value: string): Promise<void>;
    removeItem(key: string): Promise<void>;
  };
  export default AsyncStorage;
}

declare module 'vitest' {
  export function describe(name: string, fn: () => void): void;
  export function it(name: string, fn: () => void): void;
  export const expect: {
    (value: unknown): {
      toBe(expected: unknown): void;
      toContain(expected: unknown): void;
      toEqual(expected: unknown): void;
      toMatch(expected: RegExp): void;
      toBeGreaterThan(expected: number): void;
      toBeLessThan(expected: number): void;
    };
  };
}

declare module 'vitest/config' {
  export function defineConfig(config: unknown): unknown;
}
