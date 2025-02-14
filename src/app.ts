import { App, Gtk, Gdk } from "astal/gtk4";
import Style from "./style";
import Login from "./windows/login";
import Background from "./windows/background";
import Notify, {
  NotificationAction,
  NotificationState,
} from "./windows/notify";
import { execAsync, GLib, Variable } from "astal";
import Lock from "./windows/lock";
import State, { Mode } from "./state";
import Fetch from "./fetch";

import GtkSessionLock from "gi://Gtk4SessionLock";

async function main() {
  const notification: Variable<NotificationState> = Variable(
    NotificationAction.Dismiss,
  );
  const notify = Notify(notification);

  if (!GLib.file_test(State.wallpaper, GLib.FileTest.EXISTS)) {
    notification.set(NotificationAction.Loading("Fetching wallpaper..."));
    await execAsync([
      "bash",
      "-c",
      `curl -L '${Fetch.NekosAPI(["safe", "suggestive"])}' > ${State.wallpaper}`,
    ])
      .then(() => notification.set(NotificationAction.Dismiss))
      .catch((e) => notification.set(NotificationAction.Error(e)));
  }

  await Style.matugen()
    .catch((e) => {
      printerr("Sass failed:", e);
      return "";
    })
    .then((css) => App.apply_css(css));

  let instance: GtkSessionLock.Instance;

  if (State.mode == Mode.ScreenLock) {
    instance = new GtkSessionLock.Instance();

    instance.connect('locked', () => print("locked"));
    instance.connect('failed', () => print("failed"));
    instance.connect('unlocked', () => print("unlocked"));

    if (!instance.lock()) {
      App.quit();
    }
  }

  App.get_monitors()
    .reverse()
    .map((gdkmonitor: Gdk.Monitor) => {
      const showPopup = Variable(false);
      // const background = Background(gdkmonitor, showPopup, notification);
      switch(State.mode) {
        case Mode.Greeter:
          const login = Login(gdkmonitor, showPopup, notification);
          break;
        case Mode.ScreenLock:
          const lock = Lock(gdkmonitor, showPopup, notification, instance);
          instance.assign_window_to_monitor(lock, gdkmonitor);
          // instance.assign_window_to_monitor(background, gdkmonitor);
          break;
      }
    });
}

App.start({
  css: Style.css,
  main,
});
