---
title: MobaXterm
description: A Windows program that combines an SSH terminal and file transfer; how to download, install and use it with the cluster
---

## What MobaXterm is

MobaXterm is a program for **Windows** that puts an SSH terminal and a file browser in one window. When you log in to the cluster over SSH, the left side immediately shows the files on the cluster so you can drag and drop them, with no separate file-transfer setup. The right side is a terminal for typing commands. It suits Windows users who both run commands and send files.

MobaXterm has a free edition (Home Edition) that is enough for this. If you use macOS or Linux, use [FileZilla](/data/filezilla) or the `scp` and `rsync` commands instead.

## Download and install

1. Open the official website, [mobaxterm.mobatek.net](https://mobaxterm.mobatek.net/download.html), and choose **MobaXterm Home Edition** (the free one).
2. Choose the edition you want.

| Edition | What it is |
|---|---|
| **Installer edition** | Installs like an ordinary program. Open the installer and follow the steps. |
| **Portable edition** | Unzip it and run the program, with no installation. Suits a computer where you may not install programs. |

3. Download the file, install or unzip it according to the edition, then open MobaXterm.

## Connect to the cluster

1. Click the **Session** button on the top toolbar, then choose **SSH**.
2. Fill in the details from the table, then click **OK**.

| Field | Value |
|---|---|
| Remote host | `%SSH_HOST%` |
| Specify username | Tick this box and enter your username |
| Port | `22` |

3. Enter your password when asked. No characters appear as you type; this is normal.
4. The first time, a window may offer to save your password. Choose as you prefer (do not save it on a shared computer).
5. Once connected, the session is saved in the **Sessions** panel on the left. Next time, double-click it to connect at once.

## How to use it

After connecting, the window has two parts.

| Part | What it does |
|---|---|
| Left side (the **SFTP** panel) | Shows the files on the cluster in the folder you are in |
| Right side | A terminal. Type commands as if you had logged in with SSH. |

| Task | How |
|---|---|
| Upload | Drag files or folders from your computer (for example from Windows Explorer) onto the SFTP panel, or click the upload button on the panel's toolbar. |
| Download | Right-click a file in the SFTP panel and choose **Download**, or drag it out onto your computer. |
| Change folder | Double-click a folder in the SFTP panel, or type `cd` in the terminal. |

:::tip
If the SFTP panel does not follow the folder you change to in the terminal, turn on the option that makes the panel follow the terminal's folder (the arrow button on the SFTP panel's toolbar). The button name may differ slightly between versions.
:::

## A note on speed

MobaXterm sends files over SFTP, like FileZilla, so a single large file goes at about the same speed. If you have many small files, pack them into one file before sending. See [Moving data in and out of the cluster](/data/transfer#which-is-faster) for details.

Go back to the other methods in [Moving data in and out of the cluster](/data/transfer).
