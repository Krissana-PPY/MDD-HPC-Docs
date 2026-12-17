---
title: FileZilla
description: A drag-and-drop file transfer program for Windows, macOS and Linux; how to download, install and use it with the cluster
---

## What FileZilla is

FileZilla Client is a free program for moving files between your computer and another machine by dragging and dropping. The window has two sides: your computer on the left and the cluster on the right. It connects with the **SFTP** protocol, which runs over SSH, so you use the same username and password as when you log in to the cluster, and the data is encrypted on the way.

It suits people who do not want to type commands and need to send several files or folders. It works on Windows, macOS and Linux.

## Download and install

Download only from the official website: [filezilla-project.org](https://filezilla-project.org). Choose **FileZilla Client** (not FileZilla Server, which turns your computer into a server). Other websites may bundle unwanted programs into the installer.

| System | How to install |
|---|---|
| Windows | Open the downloaded installer, click Next through the steps, choose an install location, and click Install. If a page offers extra programs, decline them. |
| macOS | Open the downloaded file and drag the FileZilla icon into the Applications folder. |
| Linux | Install it from your system's package manager, for example `sudo apt install filezilla` (Ubuntu/Debian) or `sudo dnf install filezilla` (Fedora). |

## Connect to the cluster

1. Open FileZilla, choose **File → Site Manager**, and click **New site**. Give the site a name such as `HPC KKU`.
2. Fill in the details from the table, then click **Connect**.

| Field | Value |
|---|---|
| Protocol | **SFTP - SSH File Transfer Protocol** |
| Host | `%SSH_HOST%` |
| Port | `22` |
| Logon Type | **Ask for password** (asks every time) or **Normal** (stores the password on your computer) |
| User | Your username |

3. The first time, an **Unknown host key** window asks about the server's key. Click **OK** (tick **Always trust this host** if you do not want to be asked again).
4. When the connection succeeds, the right side shows your home folder on the cluster.

You can also connect quickly from the **Quickconnect** bar at the top: enter `sftp://%SSH_HOST%` as the host, plus your username, password and port 22.

## How to use it

| Task | How |
|---|---|
| Upload | On the left, select files or folders on your computer and drag them to the right side, or right-click and choose **Upload**. |
| Download | Drag from the right side to the left, or right-click and choose **Download**. |
| See progress | The bottom panel has the tabs **Queued files**, **Failed transfers** and **Successful transfers**. |
| Continue after an interruption | When you send the same file again, the program asks what to do with the existing file. Choose **Resume** to continue from where it stopped. |
| Create a folder, delete or rename | Right-click on the right side and choose **Create directory**, **Delete** or **Rename**. |

## Make transfers faster

FileZilla can send several files at the same time. The default is 2. If you have many medium-sized files, try raising it under **Edit → Settings → Transfers → Maximum simultaneous transfers** (on macOS, FileZilla menu → Settings). A single large file will not go faster with this setting. For a comparison of all methods, see [Moving data in and out of the cluster](/data/transfer#which-is-faster).

:::caution
- Check that you are in the right destination folder before dropping files, and watch out for overwriting files with the same name.
- If you choose to save the password in FileZilla, it is stored on your computer. Do not do this on a shared computer.
:::

Go back to the other methods in [Moving data in and out of the cluster](/data/transfer), or use [MobaXterm](/data/mobaxterm) if you use Windows.
