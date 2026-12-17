---
title: Python
description: Use Python 3.14 next to the system Python 3.9, create a virtual environment in your home, and run a script as a Slurm job
---

## What it is

Python is an easy-to-read programming language used for scripts, data processing and science. The cluster has two Pythons side by side: `python3` (the system's version 3.9, used by the operating system, so it must not be changed or replaced) and `python3.14` (a newer version with `pip`). Type the full name `python3.14` when you want the newer one.

## Check the version

```bash
python3 --version      # show the system Python version (3.9)
python3.14 --version   # show the Python 3.14 version
python3.14 -m pip --version   # check that pip for Python 3.14 works
```

## Basic usage

**1. Run one line of code**

```bash
python3.14 -c "print(2 ** 10)"   # -c runs the code that follows; the result is 1024
```

**2. Create a virtual environment**, a private Python folder where you can install packages without affecting other users or the system

```bash
python3.14 -m venv ~/myenv     # create a virtual environment called myenv in your home
source ~/myenv/bin/activate    # activate it (the prompt now starts with (myenv))
python --version               # inside it, python is the Python 3.14 that created the environment
pip install requests           # install a package into myenv only (needs internet access)
deactivate                     # leave the environment
```

**3. Run a script file.** Create it with `nano hello.py` and paste this text

```python file=hello.py
import sys
print("Python", sys.version_info.major, sys.version_info.minor)
print("1+2+...+100 =", sum(range(1, 101)))
```

| Line | Meaning |
|---|---|
| `import sys` | loads the `sys` module that comes with Python, to ask about the interpreter itself |
| `print("Python", ...)` | prints the major and minor version of the Python running this file |
| `print("1+2+...+100 =", ...)` | prints the sum of 1 to 100 (`range(1, 101)` means 1 to 100) |

```bash
python3.14 hello.py   # run the file with Python 3.14
```

## Run it as a Slurm job

```bash
#!/bin/bash
#SBATCH --job-name=pyjob        # job name
#SBATCH --partition=cpu         # the cpu queue
#SBATCH --ntasks=1              # 1 task
#SBATCH --cpus-per-task=1       # 1 core
#SBATCH --mem=1G                # 1 GB of RAM
#SBATCH --time=00:05:00         # at most 5 minutes
#SBATCH --output=pyjob_%j.out   # output file (%j is the Job ID)

cd "$SLURM_SUBMIT_DIR"          # go back to the folder where you ran sbatch
python3.14 hello.py             # run the script with Python 3.14
```

Save it as `py.sh` and submit it with one command

```bash
sbatch py.sh   # send the job to the queue
```

If you use packages from a virtual environment, add the line `source ~/myenv/bin/activate` before the `python` line.

:::tryit Lab: Compare Python 3.9 with 3.14 and create a virtual environment

1. Go to the working folder and run the `hello.py` above with the system Python

   ```bash lab
   cd ~/hpc-lab           # go to the working folder
   python3 hello.py       # run with the system python3
   ```

2. Run the same file with Python 3.14 (do this on the cluster)

   ```bash
   python3.14 hello.py    # run with Python 3.14
   ```

3. Create a virtual environment in your home and check that it works

   ```bash lab
   python3 -m venv ~/labenv                       # create an environment called labenv
   source ~/labenv/bin/activate                   # activate it
   python -c "import sys; print(sys.prefix)"      # print the location of the environment in use
   deactivate                                     # leave the environment
   ```

What you should see: step 1 prints `Python 3 9` (on the cluster) and `1+2+...+100 = 5050`. Step 2 prints `Python 3 14` and the same `1+2+...+100 = 5050`. Step 3 prints a path ending in `labenv`.

:::

:::caution Pitfalls
- Never run heavy computation on the login node; submit it as a Slurm job.
- Packages installed with `pip` live in your home and count toward the 300 GB quota. Do not run `pip install` against the system `python3`; always use a virtual environment.
:::

See all software at [Available software](/software/installed).
