import type { DemoSession } from './model';

// Frontend preview only. Set to false when connecting real authentication/API.
export const adminPreviewEnabled = process.env.NEXT_PUBLIC_ADMIN_PREVIEW !== 'false';
export const adminPreviewAccount: DemoSession = {
  id: 'admin-preview', name: 'Ban quản lý làng nghề', role: 'admin',
};
