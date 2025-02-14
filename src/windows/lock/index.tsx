import { Variable } from "astal";
import { App, Astal, Gdk, astalify, Gtk, type ConstructProps } from "astal/gtk4";
import { NotificationState } from "../notify";

import GtkSessionLock from "gi://Gtk4SessionLock";

type WindowProps = ConstructProps<Gtk.Window, Gtk.Window.ConstructorProps>;
export const Window = astalify<Gtk.Window, Gtk.Window.ConstructorProps>(Gtk.Window);

export default function Lock(
  gdkmonitor: Gdk.Monitor,
  showPopup: Variable<boolean>,
  instance: GtkSessionLock.Instance,
  notification: Variable<NotificationState>,
) {
  return <Window
      visible={showPopup((t) => t)}
      // keymode={Astal.Keymode.ON_DEMAND}
      onKeyPressed={(self, keyval, keycode, state) => {
        if (keyval == Gdk.KEY_Escape) showPopup.set(false);
        // instance.unlock();
        App.quit();
      }}
      cssClasses={["Login"]}
      application={App}>
    <label label="fuck" />
  </Window>
}
