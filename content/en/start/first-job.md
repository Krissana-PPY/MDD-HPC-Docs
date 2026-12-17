---
title: Submit your first job (15 minutes)
description: Write a script with nano, submit it, monitor it and read the output of your first Slurm job, with every command explained, then try a small data file
---

Goal: submit two small jobs. The first prints a message and does a calculation. The second reads a small data file and summarizes it. Every command in the yellow boxes can be copied and pasted into SSH, and each command is explained as you go.

## Before you start: writing files with nano

**nano** is a text editor that runs in the terminal, and the easiest one for beginners. Open a file with `nano filename` (if the file does not exist yet, nano creates it when you save).

1. Type `nano hello.sh` and press Enter. You will see an empty editing screen.
2. **Paste** the text you copied (in PuTTY / MobaXterm, right-click; in Windows Terminal, press Ctrl+Shift+V; on macOS, press Cmd+V).
3. Press **Ctrl+O**, then **Enter**, to save (Write Out).
4. Press **Ctrl+X** to leave nano.

| Keys | What they do |
|---|---|
| Ctrl+O, Enter | Save the file |
| Ctrl+X | Leave nano (if you have not saved, it asks whether to save; answer `Y`, then press Enter) |
| Ctrl+W | Search for text |
| Ctrl+K | Cut the whole line (use it to delete a line) |
| Arrow keys | Move the cursor (in nano you cannot place the cursor by clicking) |

:::tip Check that the file was saved
Type `cat hello.sh` to print the file. If you see the text you just pasted, it is saved.
:::

## Lab 1: Hello, cluster

:::tryit Lab 1: Submit a job that prints a message and does a calculation

1. **Create a working folder** and move into it

   ```bash lab
   mkdir -p ~/hpc-lab && cd ~/hpc-lab
   ```

   - `mkdir -p ~/hpc-lab` creates a folder called `hpc-lab` in your home directory (`~` means your home directory; `-p` means no error if it already exists).
   - `&&` runs the next command only if the previous one succeeded.
   - `cd ~/hpc-lab` moves you into that folder.

2. **Create the job script.** Type `nano hello.sh`, paste the text below, then save (Ctrl+O, Enter) and exit (Ctrl+X).

   ```bash file=hello.sh
   #!/bin/bash
   #SBATCH --job-name=hello
   #SBATCH --partition=short
   #SBATCH --ntasks=1
   #SBATCH --cpus-per-task=1
   #SBATCH --mem=1G
   #SBATCH --time=00:02:00
   #SBATCH --output=hello_%j.out

   echo "Hello from machine $(hostname)"
   echo "Job ID = $SLURM_JOB_ID"
   python3 -c "print('1+2+...+100 =', sum(range(1, 101)))"
   ```

3. **Submit the job to the queue**

   ```bash lab
   sbatch hello.sh
   ```

   `sbatch` hands the script to Slurm. You should see (your Job ID will differ): `Submitted batch job 1234`. The number 1234 is the **Job ID**, which you use to refer to this job in other commands.

4. **Check the job status**

   ```bash lab
   squeue -u $USER
   ```

   `squeue` lists jobs that are still waiting or running. `-u $USER` shows only your own jobs (`$USER` is your username). If the list is empty, your job has finished.

5. **Read the output.** When the queue is free, this job finishes in a few seconds, and a file named `hello_<JobID>.out` appears.

   ```bash lab
   ls
   cat hello_*.out
   ```

   `ls` lists the files in the folder. `cat` prints a file, and `*` matches any text (so `hello_*.out` matches `hello_1234.out`).

   ```text
   Hello from machine compute01
   Job ID = 1234
   1+2+...+100 = 5050
   ```

   - Line 1 is the result of `echo "Hello from machine $(hostname)"`: the name of the machine that ran the job.
   - Line 2 is the result of `echo "Job ID = $SLURM_JOB_ID"`: the Job ID of this job.
   - Line 3 is the result of the `python3` command: the sum of 1 to 100.

:::

### Reading the script line by line

Lines that start with `#SBATCH` are **resource requests** that Slurm reads before the job starts (to bash they are just comments, so they do nothing). The other lines are the commands that actually run.

| Line | Meaning |
|---|---|
| `#!/bin/bash` | Always the first line. It says the script runs with bash. |
| `#SBATCH --job-name=hello` | Sets the job name (the name you see in the NAME column of `squeue`). |
| `#SBATCH --partition=short` | Chooses the `short` partition (queue), for testing; jobs may run up to 2 hours. |
| `#SBATCH --ntasks=1` | The number of tasks (processes running at the same time). An ordinary job uses 1. |
| `#SBATCH --cpus-per-task=1` | The number of CPU cores per task. This asks for 1 core. |
| `#SBATCH --mem=1G` | The RAM you ask for: 1 GB. If the program uses more, Slurm stops the job. |
| `#SBATCH --time=00:02:00` | The longest time you ask for (hours:minutes:seconds). If the job runs past 2 minutes, Slurm stops it. |
| `#SBATCH --output=hello_%j.out` | Writes everything the program prints into this file. `%j` is replaced by the Job ID (if you leave this out, the file is `slurm-<JobID>.out`). |
| `echo "..."` | Prints a message (into the output file). |
| `$(hostname)` | Runs the `hostname` command (it gives the machine's name) and puts the result here. If you see `compute01`, the job really ran on a **compute node**, not the login node. |
| `$SLURM_JOB_ID` | A variable that Slurm sets for you. Its value is this job's Job ID. |
| `python3 -c "..."` | Runs one line of Python. `sum(range(1, 101))` adds the numbers 1 to 100 and gives 5050. |

The `#SBATCH` lines must come **before the first command** in the script, or Slurm will not read them. See every option on the [Writing a job script](/slurm/job-script) page.

## Lab 2: Send a small data file to be processed

Real jobs usually read your own data files. In this lab you create a 5-line file of scores, write a short awk program in a file, then have a job run that program to calculate the count, sum, mean and maximum.

:::tryit Lab 2: A job that reads a data file

1. **Create the data file.** Type `nano grades.csv`, paste the text below, then save and exit. (CSV is a table stored as plain text, with values separated by commas.)

   ```text file=grades.csv
   name,score
   Anan,72
   Malee,88
   Somchai,65
   Nida,91
   Preecha,79
   ```

   | Line | Meaning |
   |---|---|
   | `name,score` | The header line: column 1 is the student's name and column 2 is the score. |
   | `Anan,72` ... `Preecha,79` | One student per line: the name, a comma, then the score. There are 5 data lines. |

2. **Create the awk program.** Type `nano stats.awk`, paste the text below, then save and exit. This file is the "recipe" that awk applies to the data file.

   ```awk file=stats.awk
   # stats.awk: summarize the scores in column 2 of a csv file
   BEGIN { FS = "," }                          # columns are separated by commas
   NR > 1 { n++; s += $2; if ($2 > m) m = $2 } # every data line (skip the header line)
   END {
       print "count =", n
       print "sum =", s
       print "mean =", s / n
       print "max =", m
   }
   ```

   Every line of this program is explained in the table "Reading the awk program part by part" below this box.

3. **Create the job script.** Type `nano stats.sh`, paste the text below, then save and exit. The script calls awk to run `stats.awk` on `grades.csv`.

   ```bash file=stats.sh
   #!/bin/bash
   #SBATCH --job-name=stats
   #SBATCH --partition=short
   #SBATCH --ntasks=1
   #SBATCH --cpus-per-task=1
   #SBATCH --mem=1G
   #SBATCH --time=00:02:00
   #SBATCH --output=stats_%j.out

   echo "Reading file: grades.csv"
   awk -f stats.awk grades.csv
   ```

   | Line | Meaning |
   |---|---|
   | `#!/bin/bash` and the `#SBATCH` lines | The same as in `hello.sh` (see the table above), except that the job name is `stats` and the output file is `stats_%j.out`. |
   | `echo "Reading file: grades.csv"` | Prints a line saying which file is being read. |
   | `awk -f stats.awk grades.csv` | Runs awk with the program `stats.awk` on the data file `grades.csv`. Its output goes into the output file too. |

4. **Submit the job and read the result**

   ```bash lab
   sbatch stats.sh
   cat stats_*.out
   ```

   ```text
   Reading file: grades.csv
   count = 5
   sum = 395
   mean = 79
   max = 91
   ```

   - `sbatch stats.sh` submits the job, and `cat stats_*.out` prints its output file (`*` matches the Job ID).
   - `Reading file: grades.csv` comes from the `echo` line.
   - `count = 5` is the number of data lines, `sum = 395` is 72+88+65+91+79, `mean = 79` is 395 / 5, and `max = 91` is the highest score.

:::

Reading the awk program part by part:

| Part | Meaning |
|---|---|
| `awk -f stats.awk grades.csv` | `awk` is a program that processes text one line at a time. `-f stats.awk` reads the instructions from the file `stats.awk`, and `grades.csv` is the data file to read. |
| `# ...` | An awk comment. It does nothing and only explains the code. |
| `BEGIN { ... }` | Runs **before** any data is read. Here it sets `FS = ","`, so columns are separated by `,`. |
| `NR > 1 { ... }` | Runs on every line where `NR` (the line number) is greater than 1, which skips the header line `name,score`. |
| `$2` | The value in column 2 of the current line, which is the score (in awk, `$2` is not a shell variable). |
| `n++` | Adds 1 to the line counter. |
| `s += $2` | Adds the score to the running total `s`. |
| `if ($2 > m) m = $2` | If this score is higher than the highest seen so far, remember it in `m`. |
| `END { ... }` | Runs **after** every line has been read, to print the summary (`s / n` is the mean). |
| `print "count =", n` | Prints the text `count =` followed by the value of `n` (the number of data lines). |
| `print "sum =", s` | Prints the total of all scores. |
| `print "mean =", s / n` | Prints the total divided by the count, which is the mean. |
| `print "max =", m` | Prints the highest score. |

A Slurm job starts in **the folder where you ran `sbatch`**, so it finds `stats.awk` and `grades.csv` without a full path.

:::note Using your own data file
For a large file, or one you already have on your computer, there is no need to type it in nano. Upload it to `/home` from the **Files** page of the portal, or with `scp`; see [Transferring files](/data/transfer). Then change the file name in the script to match yours.
:::

:::tip See how many resources the job used
```bash
sacct -j 1234 --format=JobID,JobName,State,Elapsed,MaxRSS   # job record: -j picks the job (use your Job ID); --format picks the columns
```
`sacct` shows the record of finished jobs. Replace `1234` with your Job ID. `State` is the final status, `Elapsed` is the real time used, and `MaxRSS` is the most RAM the job really used; use it to tune `--mem` next time.
:::

## Quiz: try it yourself

Practice editing files and testing the result with three challenges. Follow the steps in the yellow boxes, then compare what you get with "You should see".

:::tryit Challenge 1: a job that runs out of time

Goal: see what Slurm does when a job needs more time than it asked for.

1. Open the script in nano

   ```bash
   cd ~/hpc-lab   # move into the working folder
   nano hello.sh  # open the script in the editor
   ```

2. Make two changes, then save (Ctrl+O, Enter) and exit (Ctrl+X)

   | What to change | Before | After |
   |---|---|---|
   | The time requested | `#SBATCH --time=00:02:00` | `#SBATCH --time=00:00:10` |
   | Add a new line **before** the `python3` line | (nothing) | `sleep 60` |

   (`sleep 60` waits 60 seconds, which is longer than the 10 seconds you asked for.)

3. Submit the job again and wait about a minute

   ```bash
   sbatch hello.sh   # submit the script to the queue
   ```

4. Check the final status (replace `1234` with your Job ID)

   ```bash
   sacct -j 1234 --format=JobID,JobName,State,Elapsed   # record of job 1234 with four columns
   ```

   You should see (State is `TIMEOUT` and Elapsed is about 10 seconds)

   ```text
   JobID           JobName      State    Elapsed
   ------------ ---------- ---------- ----------
   1234              hello    TIMEOUT   00:00:10
   ```

   - The first line is the column names (the four columns you chose with `--format`), and the second line of dashes only separates them from the data.
   - `1234` is the Job ID, `hello` is the job name, `TIMEOUT` is the final state (Slurm stopped the job because the time ran out), and `00:00:10` is the time it ran (hours:minutes:seconds).

:::

:::tip Answer to challenge 1
The job asked for only 10 seconds but needs at least 60, so Slurm stopped it when the time ran out and recorded the state `TIMEOUT`. Remember: ask for enough `--time` with some margin, but not far more than you need. When you finish, change `--time` back to `00:02:00` and delete the `sleep 60` line.
:::

:::tryit Challenge 2: add the minimum score

Goal: change the awk program so that it also prints the lowest score, then submit the job again (you do not need to change `stats.sh`).

1. Open the awk file in nano

   ```bash
   cd ~/hpc-lab    # move into the working folder
   nano stats.awk  # open the awk program in the editor
   ```

2. Make two changes, then save and exit

   - **Change 1.** In the line that starts with `NR > 1`, add a condition that keeps the lowest score in a variable `lo`, at the end inside the braces.

     Before

     ```text
     NR > 1 { n++; s += $2; if ($2 > m) m = $2 }
     ```

     (This is the line from before; each part is explained in the awk table above.)

     After (the first data line is `NR == 2`, so it provides the starting value of `lo`)

     ```text
     NR > 1 { n++; s += $2; if ($2 > m) m = $2; if (NR == 2 || $2 < lo) lo = $2 }
     ```

     The new part is `if (NR == 2 || $2 < lo) lo = $2`: if this is the first data line (`NR == 2`) **or** (`||`) the score is lower than the lowest so far (`$2 < lo`), remember it in `lo`.

   - **Change 2.** In the `END` part, add this line after `print "max =", m`

     ```text
     print "min =", lo
     ```

     (It prints the text `min =` followed by the lowest score kept in `lo`.)

3. Submit the job again and read the result

   ```bash
   sbatch stats.sh                      # submit the job again
   cat $(ls -t stats_*.out | head -1)   # print the newest output file
   ```

   (`ls -t` sorts files from newest to oldest and `head -1` picks the first one, which is the output of your latest job. `$( ... )` puts that file name into the `cat` command.)

   You should see a new line at the end

   ```text
   Reading file: grades.csv
   count = 5
   sum = 395
   mean = 79
   max = 91
   min = 65
   ```

   The first five lines are the same as before. The last line, `min = 65`, is the new `print "min =", lo` line: the lowest score (Somchai, 65).

:::

If you get stuck, this is the finished `stats.awk`

```awk answer=stats.awk run=stats.sh
# stats.awk: summarize the scores in column 2 of a csv file
BEGIN { FS = "," }
NR > 1 { n++; s += $2; if ($2 > m) m = $2; if (NR == 2 || $2 < lo) lo = $2 }
END {
    print "count =", n
    print "sum =", s
    print "mean =", s / n
    print "max =", m
    print "min =", lo
}
```

This file is the same as the earlier `stats.awk` with two changes: the `NR > 1` line now also tracks the lowest score in `lo`, and the last `print` line shows it.

:::tryit Challenge 3 (bonus): cancel a running job

Goal: practice cancelling a job with `scancel`.

1. Create a job script that waits for a long time with `nano wait.sh`

   ```bash file=wait.sh
   #!/bin/bash
   #SBATCH --job-name=wait
   #SBATCH --partition=short
   #SBATCH --time=00:05:00
   #SBATCH --output=wait_%j.out

   sleep 120
   ```

   | Line | Meaning |
   |---|---|
   | `#!/bin/bash` | The script runs with bash. |
   | `#SBATCH --job-name=wait` | The job name is `wait`. |
   | `#SBATCH --partition=short` | Use the `short` partition (queue). |
   | `#SBATCH --time=00:05:00` | Ask for at most 5 minutes. |
   | `#SBATCH --output=wait_%j.out` | Write the output to `wait_<JobID>.out`. |
   | `sleep 120` | Wait 120 seconds and do nothing else, so the job stays in the queue long enough to cancel. |

   (Lines you leave out, such as `--ntasks` and `--mem`, use Slurm's default values.)

2. Submit it, then check the status and note the Job ID

   ```bash
   sbatch wait.sh      # submit the job; note the Job ID it prints
   squeue -u $USER     # list your waiting or running jobs
   ```

3. Cancel the job (replace `1234` with your Job ID), then check again

   ```bash
   scancel 1234                                  # cancel job 1234
   squeue -u $USER                               # the job should no longer be listed
   sacct -j 1234 --format=JobID,JobName,State    # its record should show CANCELLED
   ```

   You should see that `squeue` no longer lists the job, and `sacct` shows the state `CANCELLED`

   ```text
   JobID           JobName      State
   ------------ ---------- ----------
   1234               wait  CANCELLED
   ```

   The first line is the column names and the dashes only separate them from the data. `1234` is the Job ID, `wait` is the job name, and `CANCELLED` is the final state (you cancelled the job).

:::

When you have finished, open the **Job history** page in the portal. You will see every job you submitted, and you can open their output files.

## Summary of the commands used on this page

| Command | What it does |
|---|---|
| `mkdir -p folder` | Create a folder |
| `cd folder` | Move into a folder |
| `ls` | List the files |
| `nano file` | Open a file to write or edit it |
| `cat file` | Print the contents of a file |
| `sbatch script` | Submit a job to the queue and get a Job ID |
| `squeue -u $USER` | See your jobs that are waiting or running |
| `sacct -j JobID` | See the record and final status of a job |
| `scancel JobID` | Cancel a job |
| `awk -f program datafile` | Process a data file with an awk program stored in a file |

Next: [Writing a job script](/slurm/job-script)
