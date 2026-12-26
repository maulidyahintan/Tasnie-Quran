/* global jest */
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
);

jest.mock('expo-haptics', () => ({
  selectionAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  NotificationFeedbackType: { Success: 'success', Warning: 'warning' },
}));

jest.mock('expo-keep-awake', () => ({ useKeepAwake: jest.fn() }));

/** Pemutar palsu: tes mengirim status lewat `emit` tanpa audio sungguhan. */
jest.mock('expo-audio', () => {
  const players = [];
  return {
    players,
    createAudioPlayer: jest.fn((source) => {
      const listeners = new Set();
      const player = {
        source,
        play: jest.fn(),
        pause: jest.fn(),
        replace: jest.fn((next) => {
          player.source = next;
        }),
        seekTo: jest.fn(() => Promise.resolve()),
        setPlaybackRate: jest.fn(),
        setActiveForLockScreen: jest.fn(),
        clearLockScreenControls: jest.fn(),
        remove: jest.fn(),
        addListener: (_, listener) => {
          listeners.add(listener);
          return { remove: () => listeners.delete(listener) };
        },
        emit: (status) => [...listeners].forEach((listener) => listener({ error: null, ...status })),
      };
      players.push(player);
      return player;
    }),
    preload: jest.fn(() => Promise.resolve()),
    setAudioModeAsync: jest.fn(() => Promise.resolve()),
  };
});

/** Pengenal suara palsu dengan perilaku mulai/berhenti yang sama. */
jest.mock('expo-speech-recognition', () => {
  const listeners = new Map();
  const module = {
    granted: true,
    start: jest.fn(() => module.emit('start', null)),
    abort: jest.fn(),
    isRecognitionAvailable: jest.fn(() => true),
    requestPermissionsAsync: jest.fn(() => Promise.resolve({ granted: module.granted })),
    addListener: (event, listener) => {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(listener);
      return { remove: () => listeners.get(event).delete(listener) };
    },
    emit: (event, payload) => [...(listeners.get(event) ?? [])].forEach((listener) => listener(payload)),
  };
  return { ExpoSpeechRecognitionModule: module };
});

jest.mock('expo-file-system', () => {
  class Directory {
    constructor(...parts) {
      this.uri = parts.map((part) => part.uri ?? part).join('/');
    }
    create() {}
  }
  class File {
    static files = new Set();
    static downloadFileAsync = jest.fn(async (_, file) => {
      File.files.add(file.uri);
      return file;
    });
    constructor(...parts) {
      this.uri = parts.map((part) => part.uri ?? part).join('/');
    }
    get exists() {
      return File.files.has(this.uri);
    }
    delete() {
      File.files.delete(this.uri);
    }
    async move(target) {
      File.files.delete(this.uri);
      File.files.add(target.uri);
    }
  }
  return { Directory, File, Paths: { document: new Directory('file:///doc') } };
});

jest.mock('./src/services/notifications', () => {
  const Notifications = {
    cancelAllScheduledNotificationsAsync: jest.fn(() => Promise.resolve()),
    scheduleNotificationAsync: jest.fn(() => Promise.resolve('id')),
    setNotificationChannelAsync: jest.fn(() => Promise.resolve()),
    setNotificationHandler: jest.fn(),
    requestPermissionsAsync: jest.fn(() => Promise.resolve({ granted: true })),
    AndroidImportance: { HIGH: 6 },
    SchedulableTriggerInputTypes: { DATE: 'date', DAILY: 'daily' },
  };
  return { Notifications, loadNotifications: async () => Notifications };
});

/** Daftar tervirtualisasi butuh ukuran layar; dalam tes semua barisnya digambar. */
jest.mock('@shopify/flash-list', () => {
  const { createElement, Fragment, useImperativeHandle } = require('react');
  const { View } = require('react-native');
  const FlashList = ({ data, renderItem, ref, ListHeaderComponent, ListEmptyComponent }) => {
    useImperativeHandle(ref, () => ({ scrollToIndex: jest.fn(() => Promise.resolve()) }));
    return createElement(
      View,
      null,
      ListHeaderComponent,
      data.length === 0 && ListEmptyComponent,
      data.map((item, index) => createElement(Fragment, { key: index }, renderItem({ item, index }))),
    );
  };
  return { FlashList };
});
