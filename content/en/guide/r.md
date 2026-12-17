---
title: R
description: Use R 4.6 with Rscript, install packages into your home, and run an R script as a Slurm job
---

## What it is

R is a language for statistics, data analysis and plotting. This page shows R in the terminal (`R` and `Rscript`). If you want a code editor in the browser, open RStudio from the web portal; see the [RStudio](/software/rstudio) page.

:::note R is installed on the compute nodes only
R is not available on the login node. To try the commands on this page, get a compute node first.

```bash
srun --partition=short --cpus-per-task=2 --mem=4G --time=00:30:00 --pty bash   # an interactive compute node: short queue, 2 CPUs, 4 GB RAM, 30 minutes; --pty bash = open a shell you type in
```

Type `exit` when you are done, to give the machine back. Jobs submitted with `sbatch` already run on a compute node, so they do not need this step.
:::

## Check the version

```bash
R --version                       # show the R version (4.6)
Rscript --version                 # show the Rscript version, the tool that runs scripts
Rscript -e 'print(1 + 1)'         # -e runs one R command; the result is [1] 2
```

## Basic usage

**1. Run a short command from the terminal**

```bash
Rscript -e 'x <- c(72, 88, 65, 91, 79); print(mean(x))'   # make a vector of scores, then print the mean (79)
```

**2. Install a package into your home** (you cannot install into the system R; create your personal library folder once first, because `Rscript` cannot ask to create it for you)

```bash
mkdir -p "$(Rscript -e 'cat(Sys.getenv("R_LIBS_USER"))')"   # create your personal library folder in your home (once; -p = no error if it exists); R reports its name in the variable R_LIBS_USER
Rscript -e 'install.packages("jsonlite", repos = "https://cloud.r-project.org")'   # install the jsonlite package (needs internet access)
Rscript -e 'library(jsonlite); print(toJSON(list(a = 1)))'   # use the installed package
Rscript -e '.libPaths()'                                       # show the folders R searches for packages (including the one in your home)
```

**3. Run a script file.** Create it with `nano scores.R` and paste this text

```r file=scores.R
scores <- c(72, 88, 65, 91, 79)
cat("n =", length(scores), "\n")
cat("mean =", mean(scores), "\n")
cat("max =", max(scores), "\n")
```

| Line | Meaning |
|---|---|
| `scores <- c(...)` | makes a vector of 5 scores and stores it in `scores` (`<-` assigns a value) |
| `cat("n =", length(scores), "\n")` | prints the number of values (`length`), then a new line (`"\n"`) |
| `cat("mean =", mean(scores), "\n")` | prints the mean |
| `cat("max =", max(scores), "\n")` | prints the largest value |

```bash
Rscript scores.R   # run the R script file
```

## Run it as a Slurm job

```bash
#!/bin/bash
#SBATCH --job-name=rjob         # job name
#SBATCH --partition=cpu         # the cpu queue
#SBATCH --ntasks=1              # 1 task
#SBATCH --cpus-per-task=1       # 1 core
#SBATCH --mem=2G                # 2 GB of RAM
#SBATCH --time=00:10:00         # at most 10 minutes
#SBATCH --output=rjob_%j.out    # output file (%j is the Job ID)

cd "$SLURM_SUBMIT_DIR"          # go back to the folder where you ran sbatch
Rscript scores.R                # run the R script
```

Save it as `r.sh` and submit it with one command

```bash
sbatch r.sh   # send the job to the queue
```

:::tryit Lab: Run an R script and submit it as a job

R is not installed in this manual's test environment, so these steps are done on the cluster.

1. Create `scores.R` as above, then run it

   ```bash
   Rscript scores.R   # run the script
   ```

2. Create `r.sh` as above, then submit it and read the result

   ```bash
   sbatch r.sh          # submit the job
   cat rjob_*.out       # show the output (* stands for the Job ID)
   ```

What you should see (both steps give the same result)

```text
n = 5
mean = 79
max = 91
```

:::

:::caution Pitfalls
- Never run heavy computation on the login node; submit it as a Slurm job.
- R packages are installed in your home and count toward the 300 GB quota. Packages that need compiling take several minutes, so install only what you need.
:::

See all software at [Available software](/software/installed).
