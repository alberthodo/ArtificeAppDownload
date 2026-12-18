# Artifice changelog

Every change to Artifice, newest first. Artifice updates itself, so you get these changes without doing anything.

## Version 0.9.1 · Next update

Open a question in Activity to see which passages Artifice shared with your AI and any further searches your AI reported.

### New

- **Help from the first question.** Artifice can share relevant project details as soon as you ask a question in Claude Code, Codex, Gemini or Antigravity.
- **A closer look at each answer.** Open a question in Activity to read the passages Artifice shared. When your AI reports extra reading or searches, you can see those too.
- **Work projects.** If your organization gives you a code, enter it at sign-in or in Settings to add work projects separately from your personal ones.

### Improved

- **Recent projects.** Jump back into a project from the sidebar, or choose All projects to find an older one. Each project brings its files, activity and settings together.
- **Overview.** See how often your AI answered without looking anything else up. Only answers with a confirmed outcome count toward this figure.
- **Browsing files.** Open a file for a closer look and return to the same spot in your project.

### Fixed

- **Plan and billing.** Open Account & billing in Settings to find your plan and payment options again.
- **Activity.** Questions that received project details automatically now appear alongside other requests.

## Version 0.2.0 · Not released

Artifice now reads databases and SQL, so your AI knows your tables, columns and how they connect.

### New

- **SQL files, read the way code is.** Each table, view, function and trigger in a `.sql` file is its own part, with its indexes, comments and policies kept with it. Postgres, MySQL, SQLite, SQL Server, Oracle, Snowflake and BigQuery all work.
- **Your migrations, as they stand today.** Artifice replays a migrations folder (Supabase, Prisma, Rails, Flyway, numbered files) into each table's current shape, so your AI reads one table instead of forty migrations. Prisma, DBML and Rails schema files are read too.
- **Database files.** SQLite files in a project show their tables, how they connect, and a few example rows, with personal details removed and sensitive columns (passwords, card numbers, salaries) hidden. Turn the rows off in Settings › this project.
- **Your project's database, read by itself.** When a project names its database (in `.env`, Supabase, Prisma, Docker Compose, Rails, Django, .NET or Spring settings) with its password, Artifice reads its structure on its own: tables, columns, keys and how they connect, never its rows, running only read-only queries, and again once a day. It uses the password where the project keeps it and never copies it. A database without a password there is offered on Home. Stop any of them in Settings › this project.
- **Connect any database.** Add a project now offers "Choose a folder" or "Connect a database". Paste a Postgres, MySQL or SQL Server link. Databases saved in DBeaver, DataGrip, pgAdmin, TablePlus or Azure Data Studio are suggested. Passwords you give stay on your computer, in its keychain or a file only you can read.
- **Queries and code know their tables.** Every query, view and function, and the code that uses a table (SQL in strings, Supabase, Knex, Prisma, Drizzle, SQLAlchemy, Django, JPA and Rails), is linked to the tables and columns it reads or writes. A question about a table brings the code that uses it, and the other way round.
- **How tables join.** When your AI's question spans several tables, its briefing says how they connect through their keys (`refunds.order_id → orders.id → customers.id`), so it writes the join without opening every table.
- **Your AI learns what it keeps needing.** When a question keeps coming back (three times, on different days or in different conversations) and the AI kept searching past its briefing, Artifice tells the AI, and the AI saves the answer as a Memory, or the steps as a Playbook. Artifice checks every detail against your files before keeping it, refuses anything about the moment or personal data, and marks it "learned" until it has helped twice. You can undo any of it, and turn it off in Settings › your project.
- **Playbooks your AI can use.** AI tools can now save a Playbook and follow one step by step, and a briefing offers the Playbook that fits the task.
- **Fewer, clearer tools for AI tools.** `artifice_read` now reads a file or anything from a briefing; `artifice_remember_steps` and `artifice_follow_steps` handle Playbooks. Tools AI tools rarely used are gone from the list (they still work), so every message carries fewer tokens.
- **For IT.** `"live_databases": false` in the policy file turns live databases off on every computer, and `"auto_learn": false` turns off learning from repeated questions.

## Version 0.1.9 · December 10, 2026

Your AI now uses Artifice by itself, setup takes two minutes, and Artifice has a Pro plan with a free trial.

### New

- **Your AI uses Artifice by itself.** You no longer need to type "use Artifice" or remind your AI. Claude, Claude Code and Codex ask Artifice on their own whenever you ask about your files, and leave it out when they're changing code. After a long conversation is summarised, they're reminded again.
- **Codex gets briefed too.** Codex now gets the same automatic briefings as Claude Code. Approve Artifice once in Codex › Settings › Hooks.
- **The right project in chat apps.** In the Claude app, Artifice picks the project your question is about, and says which one it used.
- **A new setup.** Artifice suggests the folders your AI works in most (found from Claude, Codex, Cursor, VS Code, Windsurf and Antigravity on this computer), connects each AI app in one click, and lets you try it: ask your AI one question and see what Artifice gave it, and how many tokens it saved. Run it again any time from Settings › Set up again.
- **Pro, a free trial, and free for students.** Everything is free for 14 days. Then choose Pro ($5.99 a month or $59 a year), or use Artifice free with a student email or a code.
- **Every question in its own model.** Activity shows which model answered each question, and savings are counted in that model's tokens and prices, so using several AIs no longer lumps them together. Artifice reads the model from Claude Code (in the terminal or the Claude app's Code tab) and Codex itself. The Claude app's chat, Cursor, Windsurf, Copilot and Antigravity don't tell other apps their model, so your AI names it each time it asks Artifice, a few tokens a question. A question whose model wasn't named is listed as "Model not named". Settings no longer asks which AI you use most.
- **Always the latest models.** Artifice checks the list of AI models and their prices once a day, so new ones, like Gemini 4 Hydrogen, Carbon and Neon, GPT-6.2 and Claude Fable 5.2, are counted correctly without an update.
- **Why Artifice stayed quiet.** When your AI asks from a folder that isn't added, the setup says so and offers to add it. Artifice keeps this record on your computer only.

### Improved

- **Long documents.** When the best section is too long to hand over whole, your AI now gets its opening paragraphs, cut at a sentence, instead of only the file's name.
- **A new look.** A new app icon, and the Artifice wordmark as on the website.
- **Smoother while reading.** Adding several folders at once no longer makes the window flicker.
- **Set up again can be closed.** Close it at any step with the × at the top, or Esc on its first screen. What you added or connected stays.

### Fixed

- On Windows, a small window flashed on and off every few seconds while the payment page was open. Artifice no longer opens a window in the background on Windows.
- A payment link from Artifice could be forwarded and opened by someone else, showing your email. A link now works only in the browser that opened it first, and your email is partly hidden on the page.

## Version 0.1.8 · November 10, 2026

Artifice now reads your documents, not just code and text, and the app is redesigned around what you want to know.

### New

- **A calmer Artifice.** The app has five places in plain words: **Home** (is it working?), **Library** (your documents), **Memory** (what was learned), **Playbooks** (step-by-step work) and **Activity** (what your AI did). Notebook is now Memory, and Jobs are now Playbooks. Everything you had is still there.
- **An Artifice account.** Sign in in your browser with Google, Microsoft, an email link or your company's single sign-on. Your account page shows your name and since when this computer is signed in, and lets you sign out everywhere or delete your account.
- **Memory you can add to.** Write a rule or a note your AI should always know, search what's been learned, and go through new memories one at a time: keep, edit or remove each with one key.
- **Playbooks that read like a sentence.** Fill in the blanks, edit steps where they are, and try a playbook before you run it. Each run shows how far it got.
- **Activity in tokens.** Activity shows how many tokens Artifice saved, which AI tools asked, the questions your AI keeps asking (remember the answer, or make it a playbook) and the questions Artifice had nothing for, so you can add a document or write the answer.
- **Connect any AI app.** AI tools shows each app with its own logo and when it last asked. Using one that isn't listed? Follow the steps, or let your AI connect itself.
- **Your documents, readable here.** Library lists every file in your project, with each document's own title. Open one to read it at the page your AI used, or type a question to see exactly what your AI would get.
- **See what your AI was given.** Every briefing in Activity opens to show the passages your AI got, and what it opened on its own afterwards.
- **A short welcome.** New users add a folder and connect their AI in four steps. The first time your AI uses Artifice, it says so.
- **PDF, Word, Excel, PowerPoint and more.** Artifice now reads PDF, Word, Excel and PowerPoint files (including the older 97–2003 formats), OpenDocument, RTF, EPUB, CSV, emails and Outlook messages. Your AI gets the right page, slide or sheet with a question, and Artifice can hand it a whole document when it needs one. In our tests on a folder of company documents, AI answers were clearly better (8.2 vs 6.6 out of 10) and cost 13% less than without Artifice.
- **Diagrams that make sense.** For Visio, draw.io and Excalidraw diagrams, Artifice keeps what connects to what ("Order service → Payment API"), not just the labels.
- **Open any document in Artifice.** PDFs page by page, Word documents with their layout, spreadsheets sheet by sheet, slides, emails, diagrams and pictures, at the page, slide or sheet your AI was given. Search everything with ⌘K (Ctrl+K on Windows).
- **Scans and pictures.** On a Mac, Artifice reads the text in scanned PDFs, screenshots and photos of whiteboards with the text recognition built into macOS. Nothing extra is downloaded.

### Improved

- **Check for updates from the menu.** Choose File › Check for Updates… at any time. Artifice still checks by itself.
- **Simpler Settings.** Fewer choices, in plain sections, with exactly what's shared shown before you decide.
- **Safe with any file.** Each document is read on its own with a time limit, so a broken or unusual file can't slow Artifice down. Password-protected files are listed as such, and files up to 200 MB are read.
- **Overviews of document folders** list what each document is.
- **Better at company questions.** Artifice now recognises questions about policies, budgets, contracts and decks as questions it can answer.
- **Rate briefings.** Open a briefing in Activity and give it a thumbs up or down. Artifice learns from it.
- **Help improve Artifice with examples.** A new choice in Settings › Privacy, off unless you turn it on, shares real briefings with secrets and personal details removed. You can see an example first and leave any project out. Usage numbers now also measure how well each briefing worked, and are linked to your account once you sign in. See the [privacy policy](/privacy).
- **No restart after updates.** Your AI tools now switch to the new version of Artifice on their own, without reconnecting. This starts with the update after this one: restart your AI tools once after installing 0.1.8.

### Fixed

- A link inside a project that pointed to a file outside it could be read through it. Artifice now only reads files that are really inside the project.
- Folders full of documents made AI tools more expensive with 0.1.7, because Artifice couldn't see the documents. It now reads them.

## Version 0.1.7 · November 1, 2026

Artifice now understands what your questions mean.

### New

- **Finds things by what they mean.** Artifice now finds the code and documents a question is about by meaning, not by matching its words, using a small model that runs on your computer. "Where do we retry failed uploads?" finds the upload code even when no word matches, and "tell me about this project" no longer pulls in files that just have "project" in their name. In our tests on five real projects, AI tools answered questions for 28% less than without Artifice (0.1.6: 12% less), in fewer steps, with answers just as good.
- **Overviews that make sense.** Ask your AI about your project, or one of its folders, and it gets the project's own description and a map of what's in it.
- **Nothing when nothing fits.** When nothing in your project is close to a question, Artifice adds nothing instead of its best guess.

### Improved

- **Less noise in big projects.** 3D models, game-engine asset files, logs and data files are now kept by name only, so the code and documents stand out. Big projects catalogue several times faster (a Unity project: 4 minutes instead of 17). After you update, Artifice reads each project once more in the background; your AI keeps getting answers meanwhile.
- **The brain's connections.** The Graph page links parts that mean the same thing, instead of parts that happen to share words.

### Fixed

- Files in folders with spaces in their names (for example `Product docs/`) could be misread by your AI, which then looked for a file that doesn't exist.

## Version 0.1.6 · Not released

Artifice now spends your tokens only where it saves them.

### New

- **Quiet when your AI is coding.** When you ask your AI to fix, add or change something, Artifice adds nothing to the conversation. In our tests, coding agents found the right place on their own in a few steps, and even being handed the exact lines to change didn't make them cheaper, so anything Artifice added was extra cost. Artifice tells a question from everything else with a small model that runs on your computer in about 30 milliseconds, without asking any AI. It understands what you mean rather than looking for words, so "ok, go on", "why did you do that?", debugging and writing get nothing, and questions get the code. In our tests it was right 9 times in 10 on realistic conversations, and sent a quarter as many unneeded packs as matching words did.
- **The code for your questions.** When you ask how something works, where something is handled, or why the code does what it does, Claude Code gets the exact code to answer from: the relevant functions in full, and for classes, a map of their attributes and methods. In our tests on questions about real projects, Claude answered in fewer steps and at a lower cost, with answers about as good as before.

### Improved

- **Lighter in Claude Code.** Artifice no longer adds a "since your last session" note to every Claude Code session (you can turn it back on), its tools aren't loaded into every conversation, and Claude Code sees five of them with two sentences of instructions instead of twelve.
- **Packs your AI can rely on.** Every pack tells your AI what Artifice did (searched every file, from an index synced just now) and how to use it, worded for every AI tool.
- **Sharper packs for code.** When your AI asks Artifice for context on a code change, source code comes ahead of docs, tests, changelogs and examples, unless you ask about those, and the pack lists where the names in your request appear.

### Changed

- **Savings, as measured.** The Savings page now counts what we measured instead of estimating each pack: every question Artifice answers for your AI counts the saving of an answered question in our benchmark (about 4% of the question's cost in Claude Code, about a third of a cent with Claude Sonnet 5.5). Requests to change code count nothing, because Artifice adds nothing to them. Cursor, Codex, Gemini and other tools use the figure measured in Claude Code for now, and the page says so. Savings from earlier versions stay as they were.
- **Composer Pro is paused** while we build a better version. Projects that used Composer Pro switch to Composer when you update and keep the summaries it already wrote. If you downloaded its model, Settings → Composer Pro → Remove frees the space (about 2.5 GB).

### Fixed

- **"Database is locked" when several AI tools used Artifice at once.** After a big change to a project (switching git branches, a large pull, a big first catalog), requests from Claude, ChatGPT, Gemini and other tools could fail with "database is locked" or wait minutes. Requests now never wait behind each other: a big change is synced in the background while your AI keeps getting answers, and Artifice's database is written in small steps.
- The Overview and Savings pages showed "Loading…" every time you opened them. They now show right away and update in place.
- Running `artifice-desktop` with an option before the command (for example `-p folder summarize`) opened the app in the background instead of running the command.

## Version 0.1.5 · October 22, 2026

Antigravity and Gemini CLI on Windows fixed, and a clean way to uninstall.

### Improved

- **Antigravity, told apart.** Artifice now finds Antigravity however it’s set up (the agent app, the IDE, the command line or a single project), and files its requests under Antigravity, not Gemini CLI.
- **Uninstall cleanly.** Settings → Uninstall disconnects Artifice from every AI tool before you delete it, and can delete its data too. On Windows the uninstaller does this for you. On a Mac you can also just drag Artifice to the Trash: a small helper notices and disconnects your AI tools, and connects them again if you put Artifice back.
- **A report for when something’s off.** `artifice doctor` shows each tool’s setup, which tools have used Artifice and how often, and a log of recent sessions, ready to paste into a bug report.

### Fixed

- On Windows, connecting Gemini CLI could fail with “not valid JSON” when its settings file had comments or was saved with a byte-order mark. Artifice now reads these and keeps your comments when it connects.
- Antigravity could show as Gemini CLI, and its requests weren’t recorded, so no savings appeared. Antigravity is now recognised, and its requests count toward your project.
- Connecting an AI tool could leave Windows paths in a form some tools can’t start.
- The Savings page asked you to connect an AI tool even when one was already connected. It now says what’s connected and what to do next.

## Version 0.1.4 · October 20, 2026

Savings you can rely on, connections that just show up, and jobs anyone can write.

### New

- **Savings that stay with you.** Your savings now add up across all your projects in one place, and they are kept even if you remove a project or delete its Artifice folder. Existing savings are brought over automatically.
- **All projects or one.** The Savings page shows every project together, or just the one you have open, with a breakdown by project and by AI tool.
- **Jobs without the code.** Create and edit jobs with a simple form: a name, the steps, and the files or notes each step should use, suggested as you type. Templates fill the form in for you.
- **What’s new in the app.** Click “What’s new” at the bottom of the window to see what changed in your version.
- **Google Antigravity.** Artifice can now connect to Google Antigravity, and finds Windsurf under its new name, Devin Desktop.

### Improved

- **Folders are now projects.** What Artifice called a workspace or folder is now a project, in the app, the command line and the help pages. Old commands keep working.
- **See every connected AI tool.** Artifice now recognises AI tools you connected yourself, including ones set up for a single project or with the tool’s own commands, and shows when each one last used it.
- **Where each tool is set up.** The Connect page shows which settings file connects each tool, flags tools that have Artifice turned off, and lists other apps that use Artifice.
- **More accurate savings.** When your AI is handed the same file twice in one conversation, it counts once. Savings by tool now tell Claude Code apart from Claude Code inside the Claude app.
- **Safer connect and disconnect.** Disconnect now removes Artifice however it was added, and Artifice no longer rewrites a working setup when you update the app.

### Fixed

- The “New job” button did nothing when the list of templates was already showing.
- Removing a project, or deleting its Artifice folder, erased its savings history.
- AI tools connected outside the app (for example with “claude mcp add”) showed as not connected.
- With the same setup added twice, Claude Code could get the same context twice and have it counted twice.
- When two AI tools asked the same question at the same moment, one of them could get an error.
- Renaming a job left the old one behind.
- The Savings page went blank after removing your last project.

## Version 0.1.3 · October 16, 2026

A clearer Overview, a new Graph, savings in money, and connecting AI tools once.

### New

- **A clearer Overview.** See at a glance whether a project is ready, what your AI can use and what is kept private, which AI tools are connected, and what you saved this week.
- **A new Graph.** Explore how your files, sections and notes connect. Search, filter, and focus on one item to see what is around it.
- **Savings in money.** The Savings page leads with what you saved in money and tokens, with the trend week by week and a breakdown by AI tool.
- **Connect once.** Connect an AI tool once and it uses Artifice in every project you add, without changing your project files. A clean-up option removes the setup older versions added to folders.

### Fixed

- Bug fixes and improvements.

## Version 0.1.2 · October 16, 2026

A fix for opening Artifice on Macs.

### Fixed

- On some Macs, Artifice could refuse to open after downloading it.

## Version 0.1.1 · October 16, 2026

The first public release, with downloads, automatic updates and honest savings.

### New

- **Download and updates.** Download Artifice for macOS (Apple Silicon and Intel) and Windows (x64 and ARM). Once installed, it updates itself.
- **Counted in your AI’s tokens.** Tell Artifice which AI you mainly use, and every count, budget and saving is shown in that AI’s tokens, with how exact the count is. Claude users can measure it precisely with their own key.
- **Honest savings.** Savings are shown as a range, from a cautious to a generous estimate, in tokens and money, with every assumption spelled out. If you pay a monthly plan, money is shown as what the same use would cost at API prices.
- **Composer Pro.** An optional AI model that runs on your computer and writes clearer summaries, especially of code. Nothing leaves your computer, and it can use a copy you already have in Ollama.
- **Settings for all projects.** Choose defaults once for every project, and change them for a single project when you need to.
- **Anonymous usage numbers.** Artifice shares anonymous usage numbers to help improve it, never your files, names or questions. You are told the first time, and you can turn it off in Settings.

### Improved

- **A new name.** Carrel is now Artifice.
- **Your library stays private.** The Artifice folder inside each project is kept out of Git, Spotlight search and Dropbox sync.
- **Better summaries.** Model-written summaries are more accurate, and very short sections are left as they are.
- **A cleaner design.** A refreshed look throughout the app.

### Fixed

- Several fixes for Windows.

## Version 0.1.0 · October 14, 2026

The first preview of Artifice.

### New

- **A library for your folders.** Add any folder, empty or full of documents, notes and code. Artifice catalogs it on your computer and keeps it up to date as files change. Secrets and private files are left out.
- **The right context for your AI.** For each task, Artifice hands your AI tools just the parts of your files they need, within a token budget, instead of whole files.
- **A shared notebook.** Facts, decisions and open questions that you and your AI tools save as you work. Artifice files them, merges duplicates and flags contradictions.
- **Jobs.** Repeatable step-by-step work, with the right context prepared for every step.
- **Works with your AI tools.** Connect Claude Code, Cursor, Codex or any app that supports MCP. Claude Code also gets context with every prompt.
- **A desktop app and a command line.** Use Artifice from its app on macOS and Windows, or from the terminal.
