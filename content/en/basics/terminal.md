---
title: Basic Linux commands
description: The terminal commands you need on HPC, with small labs that are safe to try
---

The cluster runs Linux (Rocky Linux), and you control it through the terminal. This page covers only the most commonly used commands.

## Structure of a command

Every command follows the same pattern: the **command name**, followed by **options** and **arguments**, each separated by a space.

**Example 1: copy a folder**

```bash
cp -r data backup     # cp = copy; -r = include everything inside the folder; data = source; backup = destination
```

| Part | What it is | In this example |
|---|---|---|
| `cp` | The command name; it says what to do | Copy |
| `-r` | An option; it starts with `-` and changes how the command works | Copy the whole folder, including the files inside it |
| `data` | The first argument; what the command works on (the source) | The folder you want to copy |
| `backup` | The second argument (the destination) | The name of the new folder that the copy creates |

**Example 2: search for text in a file**

```bash
grep -i error job.err     # grep = search for text; -i = ignore case; error = the word to find; job.err = the file to search
```

| Part | What it is | In this example |
|---|---|---|
| `grep` | The command name | Search for text |
| `-i` | An option | Ignore upper and lower case |
| `error` | The first argument | The word to search for |
| `job.err` | The second argument | The file to search in |

To see how any command is used, run `man ls` (press `q` to quit) or `ls --help`.

## Command table

| Command | What it does | Example |
|---|---|---|
| `pwd` | Shows the current folder | `pwd` |
| `ls` | Lists files (`-l` details, `-a` includes hidden files, `-h` human-readable sizes) | `ls -lah` |
| `cd` | Changes folder (`cd` alone = go to your home folder, `cd ..` = up one level) | `cd ~/hpc-lab` |
| `mkdir` | Creates a folder (`-p` creates nested folders) | `mkdir -p a/b/c` |
| `cp` | Copies (`-r` for folders) | `cp a.txt b.txt` |
| `mv` | Moves or renames | `mv a.txt old.txt` |
| `rm` | Deletes. **Deleted files cannot be recovered.** (`-r` for folders) | `rm old.txt` |
| `cat` / `less` | Shows the whole file / shows it page by page (`q` to quit) | `less result.txt` |
| `head` / `tail` | Shows the start / end of a file (`tail -f` follows a file while it is being written) | `tail -f job.out` |
| `nano` | Edits a file in the terminal (`Ctrl+O` saves, `Ctrl+X` exits) | `nano my_job.sh` |
| `grep` | Searches for text in files | `grep -i error job.err` |
| `du -sh` | Shows the size of a folder | `du -sh ~/*` |
| `chmod +x` | Makes a script executable | `chmod +x run.sh` |

## Folder shortcuts

| Written as | Meaning |
|---|---|
| `~` or `$HOME` | Your `/home/USERNAME` |
| `.` | The current folder |
| `..` | The parent folder (one level up) |
| `$USER` | Your username |

## Variables and symbols often seen in scripts

```bash
NAME="hpc"            # create a variable (no spaces around the = sign)
echo "$NAME"          # use the variable's value; always wrap it in ""
echo "Today is $(date)"  # $( ) = insert the output of a command (here, the current date and time)
ls > files.txt        # > writes the output to a file (overwrites the old content)
ls >> files.txt       # >> appends to the end of the file
cat files.txt | wc -l # | sends the output of the first command to the next command as input
```

:::tryit Lab 2: Try the basic commands

```bash lab
mkdir -p ~/hpc-lab/basics && cd ~/hpc-lab/basics   # create the lab folder (-p = no error if it exists) and go into it
echo "Line 1" > notes.txt                         # print the text and write it to notes.txt (> = overwrite the file)
echo "Line 2 has the word error" >> notes.txt     # >> = append to the end of the file
echo "Line 3" >> notes.txt                        # append a third line
cat notes.txt                                     # show the whole file
grep -i error notes.txt                           # show only the lines that contain "error" (any case)
wc -l notes.txt                                   # wc -l = count the lines in the file
cp notes.txt backup.txt                           # copy the file to a new name
ls -l                                             # list the files with details (-l = long format)
```

What you should see: `grep` prints only line 2, `wc -l` shows `3 notes.txt`, and `ls -l` lists 2 files.

:::

:::tip
Press `Tab` to complete file names automatically. Press the up arrow to recall the previous command. `Ctrl+C` stops a command that is stuck.
:::
