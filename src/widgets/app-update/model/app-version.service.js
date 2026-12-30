import { App } from '@capacitor/app';
// @capacitor/app: App

export async function getCurrentAppInfo() {
   return App.getInfo();
}
