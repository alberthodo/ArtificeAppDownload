# Troubleshooting

| What you see | What to do |
|---|---|
| Your Mac says Artifice "can't be opened" | Open **System Settings › Privacy & Security** and click **Open Anyway** next to Artifice. |
| Windows says "Windows protected your PC" | Click **More info**, then **Run anyway**. |
| Your AI doesn't seem to use Artifice | Check **AI tools**: the tool should be listed under **Connected**. Then restart it or start a new session. In a chat app, mention the project by name. |
| An AI tool says it *points to an old copy of Artifice* | Click **Repair**. This happens when Artifice was moved or updated from another folder. |
| "Artifice can't read" a tool's settings, or a file "couldn't be read as JSON" | The settings file has a mistake. The message names the file and the line. Fix that line in a text editor, then connect again. Artifice never changes a file it can't read. |
| A file isn't in Library | In **Library**, click **files can't be read** to see why. Common reasons are a secret-like name or content, a file that's too large, password-protected or damaged, or one you skipped in **Settings**. Files your `.gitignore` leaves out, and dependency or build folders, aren't read at all and aren't listed. |
| The project says **Can't find the folder** | The folder moved or was renamed. Click **Locate…** and pick its new place, or remove the project. |
| Sign-in doesn't return to Artifice | Wait a moment for the code on the sign-in page, then choose **Paste a code** in Artifice. |
| Your AI says Artifice is signed out on this computer | Nobody is signed in, or Artifice wasn't used here for 30 days. Open Artifice and sign in, or run `artifice login`. |
| Your AI says Artifice has no active plan | Choose a plan in Artifice: the free trial, Pro, a student plan or a code. From a terminal, run `artifice plan`. If the app says your plan couldn't be confirmed, connect to the internet. |
| After deleting Artifice, a tool shows a failed "artifice" server | Remove that server in the tool, or reinstall Artifice and uninstall it from Settings. |

## Still stuck?

Run this in a terminal:

```bash
artifice doctor
```

It prints a report you can share: versions, your AI tools' connections and recent errors. It holds no file contents or questions. Send it with your question to [support@tryartifice.com](mailto:support@tryartifice.com).
