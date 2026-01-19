import { expect, Mock, test, vi } from 'vitest';
import { createTray } from './tray.js';
import { app, BrowserWindow, Menu, MenuItem } from 'electron';

vi.mock('./pathResolver.js', () => ({
    getAssetPath: vi.fn(() => '/mock/path')
}));

vi.mock("electron", () => {
    return {
        Tray: vi.fn(function() {
            return {
                setContextMenu: vi.fn(),
            };
        }),
        app: {
            getAppPath: vi.fn().mockReturnValue('/'),
            dock: {
                show: vi.fn(),
            },
            quit: vi.fn(),
        },
        Menu: {
            buildFromTemplate: vi.fn(),
        },
        BrowserWindow: vi.fn(),
    };
})

const mainWindow = { show: vi.fn() } satisfies Partial<BrowserWindow> as unknown as BrowserWindow;

test('', () => {
    createTray(mainWindow);

    const calls = (Menu.buildFromTemplate as unknown as Mock).mock.calls;
    const args = calls[0] as Parameters<typeof Menu.buildFromTemplate>;

    const template = args[0];
    expect(template).toHaveLength(2);

    (template[0]?.click)?.(template[0] as MenuItem, mainWindow, {} as KeyboardEvent);
    expect(mainWindow.show).toHaveBeenCalled();
    expect(app.dock!.show).toHaveBeenCalled();

    (template[1]?.click)?.(template[1] as MenuItem, mainWindow, {} as KeyboardEvent);
    expect(app.quit).toHaveBeenCalled();
})