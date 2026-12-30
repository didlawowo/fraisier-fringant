# The machine's power

A machine that hangs or leaves the network can be restarted without going to it, when it is plugged into a smart plug that a Home Assistant server controls. OpenSpindle shows whether the plug is on, turns it on and off, and restarts the machine.

## Setting it up

1. In Home Assistant, open your profile (your name at the bottom left), then **Security**, and create a **long-lived access token**. Home Assistant shows it once.
2. In OpenSpindle, open **Settings › Power**. Enter the server's address, such as `http://homeassistant.local:8123` (the address of any of its pages will do), and paste the token.
3. Choose **Test and read the plugs**. It only reads: nothing is turned on or off. Then choose the plug that powers the machine, and **Save**.

Choose with care: OpenSpindle cannot check that the machine is on that plug. The list holds Home Assistant's `switch` entities. **Remove** forgets the address, the plug and the token, after a question when a restart may have left the machine off; the token itself is revoked in Home Assistant.

A token gives access to everything its user can do in Home Assistant. A user of its own, without administrator rights, limits that.

## Using it

The machine button's menu, at the top right, then has the plug's state, read as the menu opens, and **Turn on**, **Turn off** and **Restart the machine**, whether or not OpenSpindle is connected to the machine. Each asks first. A restart turns the plug off, waits until it reports being off, leaves it off for 10 s, then turns it on again. The machine may home as it starts, so its axes may move.

**Turn off** and **Restart** depend on what OpenSpindle knows of the machine:

| What it knows                                                                                           | What happens                                                         |
| ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| A job or an operation is in progress, the spindle turns, the machine moves, or it is paused             | Refused, with the reason: use Stop                                   |
| The connection is lost (during a job or not), the status is missing or old, or a Stop was not confirmed | Allowed; the question warns that it may still move: look at a camera |
| The simulator is connected                                                                              | Allowed, with the same warning: it says nothing of the real machine  |
| The machine is idle, asleep or in alarm, its spindle stopped                                            | Allowed, after the question                                          |

A connected machine that hangs while it reports moving is refused too: disconnect it first, then restart it.

## When something fails

Each command is sent once and never again by itself. What the plug reports afterwards, for up to 8 s, decides how it went, not the server's answer. When it does not confirm the command, OpenSpindle goes on reading it for two minutes, sends nothing, and updates what it shows:

- **Turned off, NOT turned on again:** the restart cut the power, and the plug does not report being on again, for example because the network went down in between. Use **Turn on**, in the message or in the machine menu, once the network is back.
- **Turning off was not confirmed:** the machine may be off, even if the plug still reports being on, as some take time to report a change. A restart stops there and does not turn the plug on. **Turn on** stays available.

Before it turns the plug on again, a restart waits up to 45 s for it to answer, so that a short network failure does not lose the command. After that it sends the command all the same, once.

After a restart that did not end with the plug on, the machine button turns red and says **Off, not turned on again**, or **Maybe off**, on every tab. It says so until the plug is read on again, whoever turned it on, or until you confirm **Turn off** and the plug reports being off. It still says so after OpenSpindle was closed or crashed: the restart is recorded on the disk before it cuts the power. Removing or replacing the plug ends the warning too, and asks first. For two minutes after the plug was told to turn off, a plug that reports being on may only be slow, and the warning stays. After that it is believed: OpenSpindle cannot tell when a plug reports being on without having heard from the device itself. The next launch reads the plug and sends nothing: turning it on remains your decision.

Closing the window during a command asks first, and an update waits: **Restart to Install Update…** is refused until the command has ended. If you quit all the same, OpenSpindle ends the command before it quits, which takes up to two minutes. While a command runs, it keeps the computer from falling asleep by itself, but not when you close a laptop's lid, choose Sleep or run out of battery: a restart interrupted this way can leave the plug off until you turn it on.

## The access token

The token stays in the main process. It is encrypted with the system's key store (the Keychain on macOS, DPAPI on Windows) in the app's data folder, is never sent back to the window, and appears neither in the log nor in error reports, which leave out the server's address too. The key store is opened only once a plug is set up. If the system cannot encrypt it, the token lasts until OpenSpindle quits, one kept before is deleted, and Settings › Power asks for it again at the next launch.

It goes only to the server it was entered for: another address asks for the token again, and a redirection is refused. Over `http` it crosses the network unencrypted; use `https` if your server offers it.

## For developers

`electron/main/power` holds it. `outlets.ts` is the interface a kind of server implements (`OutletProvider`: list the outlets, read one, turn it on or off); `home-assistant.ts` is the only one, on [its REST API](https://developers.home-assistant.io/docs/api/rest/). `power-sequence.ts` runs a command. `machine-power-service.ts` keeps the settings, allows one command at a time, and keeps the record of a restart (`machine-power-left-off` in the data folder) from before the power is cut until the plug is read on. The record names its server and plug and the time of the command, stays in the data folder, and never goes to the log or to error reports. `confirm-quit.ts` asks before the window closes during a command.

`powerOffVerdict` (`src/domain/machine-power/verdict.ts`) decides from the machine's snapshot whether the power may be cut: the question shows its answer, and the main process decides again right before it sends anything, with nothing awaited in between. Reading the token may block the process on the Keychain's question, so it first lets the messages that arrived meanwhile through (`electron/main/rpc/delivered-messages.ts`). `snapshot.availability` does not apply: it says what may be sent over the connection to the machine, and refuses everything without one.
