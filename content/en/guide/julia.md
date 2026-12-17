---
title: Julia
description: Use Julia 1.12 to run scripts, install packages into your home, and submit them as Slurm jobs
---

## What it is

Julia is a language for scientific computing. It is as easy to write as Python but runs close to the speed of compiled languages, which suits simulations, mathematics and work with many loops.

:::note Julia is installed on the compute nodes only
Julia is not available on the login node. To try the commands on this page, get a compute node first.

```bash
srun --partition=short --cpus-per-task=2 --mem=4G --time=00:30:00 --pty bash   # an interactive compute node: short queue, 2 CPUs, 4 GB RAM, 30 minutes; --pty bash = open a shell you type in
```

Type `exit` when you are done, to give the machine back. Jobs submitted with `sbatch` already run on a compute node, so they do not need this step.
:::

## Check the version

```bash
julia --version                       # show the Julia version (1.12)
julia -e 'println(sum(1:100))'        # -e runs one command; the result is 5050
```

## Basic usage

**1. Run a short command**

```bash
julia -e 'println(sqrt(2))'                          # print the square root of 2
julia -e 'println(Threads.nthreads())'               # print how many threads Julia can use (the default is 1)
```

**2. Install a package.** Julia keeps packages in the `~/.julia` folder in your home automatically

```bash
julia -e 'using Pkg; Pkg.add("JSON")'                 # install the JSON package (needs internet access)
julia -e 'using JSON; println(JSON.json(Dict("a" => 1)))'   # use the installed package
```

**3. Run a script file.** Create it with `nano scores.jl` and paste this text

```julia file=scores.jl
scores = [72, 88, 65, 91, 79]
println("n = ", length(scores))
println("mean = ", sum(scores) / length(scores))
println("max = ", maximum(scores))
```

| Line | Meaning |
|---|---|
| `scores = [...]` | makes an array of 5 scores and stores it in `scores` |
| `println("n = ", length(scores))` | prints the number of values, then a new line |
| `println("mean = ", sum(scores) / length(scores))` | prints the mean (the sum divided by the count) |
| `println("max = ", maximum(scores))` | prints the largest value |

```bash
julia scores.jl   # run the Julia script file
```

## Run it as a Slurm job

```bash
#!/bin/bash
#SBATCH --job-name=jljob        # job name
#SBATCH --partition=cpu         # the cpu queue
#SBATCH --ntasks=1              # 1 task
#SBATCH --cpus-per-task=1       # 1 core
#SBATCH --mem=2G                # 2 GB of RAM
#SBATCH --time=00:10:00         # at most 10 minutes
#SBATCH --output=jljob_%j.out   # output file (%j is the Job ID)

cd "$SLURM_SUBMIT_DIR"          # go back to the folder where you ran sbatch
julia scores.jl                 # run the Julia script
```

Save it as `jl.sh` and submit it with one command

```bash
sbatch jl.sh   # send the job to the queue
```

:::tryit Lab: Run a Julia script and submit it as a job

Julia is not installed in this manual's test environment, so these steps are done on the cluster.

1. Create `scores.jl` as above, then run it

   ```bash
   julia scores.jl   # run the script
   ```

2. Create `jl.sh` as above, then submit it and read the result

   ```bash
   sbatch jl.sh         # submit the job
   cat jljob_*.out      # show the output (* stands for the Job ID)
   ```

What you should see (both steps give the same result)

```text
n = 5
mean = 79.0
max = 91
```

`79.0` has a decimal point because the `/` division in Julia always gives a floating-point number.

:::

:::caution Pitfalls
- Never run heavy computation on the login node; submit it as a Slurm job.
- Packages and precompiled files in `~/.julia` live in your home and count toward the 300 GB quota. The first run after installing a package is slower than usual because Julia is compiling.
:::

See all software at [Available software](/software/installed).
