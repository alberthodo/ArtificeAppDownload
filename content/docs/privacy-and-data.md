# Privacy and your data

## What stays on your computer

These never leave your computer:
- what's in your files;
- Artifice's library of them;
- your memories and playbooks;
- the questions your AI asks, unless you turn on examples (below).

Two settings send text from your files elsewhere, and only if you choose them:
- **Settings › Advanced › Summaries:** if you pick the Anthropic API or an OpenAI-compatible server, the text to summarise is sent to that service. **Built in** and **A local model** keep everything on your computer.
- **Settings › Advanced › Token counts › Measure…** sends up to 24 short samples from the open project to Anthropic's token counter.

Your AI tools get briefings from Artifice on your computer. What they do with them then is up to each tool and its own terms.

## Your account

Your account holds your email, the name you choose, how you sign in, and your plan.

To check your plan, Artifice tells Artifice's server which computer it's on: a random ID, the computer's name and its operating system. That's how **Your computers** in Account lists them.

If you choose Pro, you pay on Stripe's secure page in your browser. You never type your card into Artifice. If you check your school email for the student plan, it's sent to us so we can email you the code.

## Usage numbers

Artifice sends usage numbers to learn what works:
- which features are used, how long things take, and when something fails;
- how well each briefing worked: whether your AI searched again or opened files itself afterwards, whether the task went well, and your rating;
- which AI tools use Artifice, and the AI model you chose in Settings;
- the kind of computer (memory, processor, operating system);
- counts such as how many files a project has, in ranges, and its mix of file types.

They never include what's in your files, file or folder names, your questions, or error messages. Once you sign in, they're linked to your account (your email, how you signed in and your plan), so they can be followed across your computers. They're sent to PostHog, an analytics service, in the EU.

To turn them off, switch off **Settings › Privacy › Share usage numbers**, or run:

```bash
artifice privacy off
```

Setting `DO_NOT_TRACK=1` or `ARTIFICE_TELEMETRY=0` in your environment also turns them off.

## Rating briefings

Open a briefing in **Activity** and answer "Did this help your AI?" with thumbs up or down. Artifice uses it to brief better, and the rating is sent with the usage numbers.

## Examples (off unless you turn them on)

**Settings › Privacy › Share examples** shares real briefings, so we can see where Artifice gets it wrong. It needs usage numbers on. For each briefing it sends:
- your question, with secrets, email addresses, phone and card numbers and your own folder name removed;
- which files and parts the briefing held (their paths and titles), and how much of each;
- what your AI searched for or opened afterwards, and how the task went.

It never sends what's in your files or the text of the briefing. In **Settings › Privacy › What's shared, exactly**, **See an example** shows your latest briefing exactly as it would be sent, and lets you leave that project out. Examples are kept for 90 days.

## Other times Artifice goes online

- **Signing in,** through your browser, and checking now and then that you're still signed in.
- **Checking your plan,** now and then while Artifice is open.
- **Checking for updates,** on GitHub, where Artifice is published.
- **Reading a database's structure,** for a database a project names with its password (in its `.env` or settings), and for one you connect (Postgres, MySQL or SQL Server). Artifice connects from your computer straight to that database, runs only read-only queries, reads its tables, columns and how they connect, and never its rows. Nothing it reads is sent to Artifice. A password the project holds stays where it is and isn't copied; one you give stays on your computer, in its keychain or a file only you can read. Stop any of them in Settings › your project.

## On every computer you manage

To turn usage numbers, examples or live databases off on every computer, and stop people turning them back on, install a small policy file:

- **Mac:** `/Library/Application Support/Artifice/policy.json`
- **Windows:** `%ProgramData%\Artifice\policy.json`
- **Linux:** `/etc/artifice/policy.json`

```json
{ "telemetry": false, "share_examples": false, "live_databases": false }
```

`"live_databases": false` stops Artifice connecting to databases. Database files in a project (SQLite) are still read like any document. Or point `ARTIFICE_POLICY_FILE` at a file of your own. For a list of addresses to allow through a firewall, write to support@tryartifice.com.

For the full details, see the [privacy policy](/privacy).
