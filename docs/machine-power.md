# The machine's power

A machine that hangs or leaves the network can be restarted without going to it, when it is plugged into a smart plug that a Home Assistant server controls. OpenSpindle shows whether the plug is on, turns it on and off, and restarts the machine.

## Setting it up

1. In Home Assistant, open your profile (your name at the bottom left), then **Security**, and create a **long-lived access token**. Home Assistant shows it once.
2. In OpenSpindle, open **Settings › Power**. Enter the server's address, such as `http://homeassistant.local:8123` (the address of any of its pages will do), and paste the token.
3. Choose **Test and read the plugs**. It only reads: nothing is turned on or off. Then choose the plug that powers the machine, and **Save**.

Choose with care: OpenSpindle cannot check that the machine is on that plug. The list holds Home Assistant's `switch` entities. **Remove** forgets the address, the plug and the token; the token itself is revoked in Home Assistant.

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

Each command is sent once and never again by itself. What the plug reports afterwards, for up to 8 s, decides how it went, not the server's answer:

- **Turned off, NOT turned on again:** the restart cut the power, and the plug does not report being on again, for example because the network went down in between. The machine menu keeps saying so. Use **Turn on**, there or in the message, once the network is back.
- **Turning off was not confirmed:** the restart stopped there and did not turn the plug on. The machine may be off.

Quitting OpenSpindle during a command waits for its end, so that a restart does not stop halfway. A crash or a power cut of the computer can still leave the plug off.

## The access token

The token stays in the main process. It is encrypted with the system's key store (the Keychain on macOS, DPAPI on Windows) in the app's data folder, is never sent back to the window, and appears neither in the log nor in error reports, which leave out the server's address too. The key store is opened only once a plug is set up. If the system cannot encrypt it, the token lasts until OpenSpindle quits.

It goes only to the server it was entered for: another address asks for the token again, and a redirection is refused. Over `http` it crosses the network unencrypted; use `https` if your server offers it.

## For developers

`electron/main/power` holds it. `outlets.ts` is the interface a kind of server implements (`OutletProvider`: list the outlets, read one, turn it on or off); `home-assistant.ts` is the only one, on [its REST API](https://developers.home-assistant.io/docs/api/rest/). `power-sequence.ts` runs a command and `machine-power-service.ts` keeps the settings and allows one command at a time.

`powerOffVerdict` (`src/domain/machine-power/verdict.ts`) decides from the machine's snapshot whether the power may be cut: the question shows its answer, and the main process decides again before it sends anything. `snapshot.availability` does not apply: it says what may be sent over the connection to the machine, and refuses everything without one.
