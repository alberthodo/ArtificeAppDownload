# Updates and uninstalling

## Updates

Artifice checks for updates on its own. When one is ready, **Update ready** appears near the bottom of the sidebar, with **Restart to update**. You can also check from the menu bar, with **File › Check for Updates…**, or with **Check now** in **Settings › Updates**. What changed in each version is in the [changelog](/changelog).

Your AI tools carry on through an update without a restart: the next time they use Artifice, they get the new version.

## Uninstalling

Artifice adds itself to your AI tools' settings. Uninstalling it properly takes it out of them first, so no tool is left trying to start a program that's gone. Your own files are never touched.

**Mac:** open **Settings** and click **Uninstall Artifice…** at the bottom. You can choose to also delete your savings history, settings and any downloaded model, and Artifice's data in each project, which includes its memories. Click **Disconnect and uninstall**. Artifice then quits and shows itself in Finder: drag it to the Trash to finish.

Dragging Artifice straight to the Trash works too. A small helper notices that it's gone and disconnects your AI tools. Artifice's data stays on your computer.

**Windows:** uninstall Artifice the usual way, from **Settings › Apps**, or click **Uninstall Artifice…** in Artifice's Settings. The uninstaller disconnects your AI tools first. Tick **Delete the application data** to also delete Artifice's data.

**Command line:** run this, then delete the app:

```bash
artifice uninstall
```

`--delete-data` also deletes Artifice's data: savings, settings, logs, backups and any downloaded model. `--delete-libraries` also deletes each project's library, memories included.

Settings files shared with a project, such as a committed `.mcp.json`, or set by an administrator, are listed for you to remove yourself rather than changed.

Uninstalling doesn't delete your account or cancel Pro. To cancel Pro, use **Account › Plan › Cancel Pro…**. To delete your account, use **Account › Delete account…** first.
