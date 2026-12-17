---
title: Git
description: Keep a history of your file changes and exchange code with GitHub or GitLab using the basic commands
---

## What it is

Git 2.52 is a version control system. It keeps the history of your file changes so you can look back or undo them, and it downloads code from sites such as GitHub or GitLab onto the cluster.

## Check the version

```bash
git --version   # show the Git version
```

## Basic usage

Set your name and email (once; Git puts them in every commit).

```bash
git config --global user.name "Your Name"          # set the name used for commits
git config --global user.email "you@example.org"   # set the email used for commits
```

Start a history in a project folder and make the first commit.

```bash
git init                          # start using Git in the current folder
echo "hello" > notes.txt          # create an example file
git status                        # see which files are new or changed
git add notes.txt                 # put this file in the set to be saved
git commit -m "first version"     # save it as a version, with a message
git log --oneline                 # show the history, one line per commit
```

Download a project from the web and exchange changes.

```bash
git clone https://github.com/example/project.git   # copy a whole project to this machine (use your real URL)
git pull                                           # fetch new changes from the web and merge them into your files
git push                                           # send your commits to the web (you need write access)
```

## Run it as a Slurm job

Git is light and does not need to be a job. But if you want the latest code before every run, put `git pull` near the top of the script (for example after the `#SBATCH` lines and a `cd` into the project folder).

:::tryit Lab: create a repository, commit, and exchange changes

This lab uses a local folder instead of GitHub, so you can practise without an account.

1. Create a repository and make two commits.

   ```bash lab
   mkdir -p ~/hpc-lab/repo && cd ~/hpc-lab/repo   # create the project folder and go into it
   git init -q -b main                            # start Git (-q is quiet, -b main names the main branch)
   git config user.name "Test User"               # set a name for this repository only
   git config user.email "test@example.org"       # set an email for this repository only
   echo "hello" > notes.txt                       # create the file notes.txt
   git add notes.txt                              # put the file in the set to be saved
   git commit -q -m "first"                       # commit number 1
   echo "line2" >> notes.txt                      # add a line at the end of the file (>> appends)
   git status --short                             # short status
   git commit -a -q -m "second"                   # commit number 2 (-a includes all changed files)
   git log --oneline                              # show the history
   ```

2. Push to a central repository, then clone it and pull a change.

   ```bash lab
   git init -q --bare -b main ~/hpc-lab/remote.git   # create a stand-in central repository (instead of GitHub)
   git remote add origin ~/hpc-lab/remote.git        # name it origin and point it at the central repository
   git push -q -u origin main                        # send the main branch (-u remembers the destination)
   git clone -q ~/hpc-lab/remote.git ~/hpc-lab/copy  # copy the central repository into a folder called copy
   echo "line3" >> notes.txt                         # change the file in the original repository
   git commit -a -q -m "third"                       # commit number 3
   git push -q                                       # send it to the central repository
   cd ~/hpc-lab/copy                                 # go to the cloned folder
   git pull -q                                       # fetch commit number 3
   cat notes.txt                                     # show the file
   ```

What you should see: in step 1, `git status --short` shows ` M notes.txt` (the file is modified) and `git log --oneline` shows two lines, `second` and `first` (the ID at the start of each line will differ). In step 2, `cat notes.txt` shows three lines: `hello`, `line2` and `line3`.

:::

:::caution Pitfalls
- If `git commit` says it does not know who you are, set `user.name` and `user.email` first.
- Do not commit large data files or passwords into Git; they are hard to remove from the history.
:::

See all software on [Software we provide](/software/installed).
