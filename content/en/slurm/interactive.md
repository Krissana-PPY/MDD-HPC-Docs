---
title: Interactive jobs (srun)
description: Get a compute node and type commands interactively, for testing and debugging
---

With `sbatch`, you submit a job and wait for the result. `srun` instead lets you **get a compute node and type commands yourself**. It is suited to testing, debugging, or trying commands before you write a job script.

## Run a single command on a compute node

```bash
srun --partition=short --time=00:05:00 hostname   # run one command on a compute node: --partition=short = the short queue, --time = limit of 5 minutes, hostname prints the machine's name
```

The output is the name of a compute node (for example `compute01`), not the login node. This confirms that the command ran on a compute node.

## Open a terminal on a compute node

```bash
srun --partition=short --cpus-per-task=2 --mem=4G --time=00:30:00 --pty bash   # request the short queue, 2 CPU cores, 4 GB RAM, 30 minutes, and open an interactive bash shell
```

| Part | Meaning |
|---|---|
| `--pty bash` | Opens an interactive shell (pseudo-terminal) |
| Options such as `--partition ... --time` | Same as the `#SBATCH` options |

Type `exit` when you are done so that the node becomes available to others. **Do not forget to exit**, because the resources stay reserved until the time limit is reached.

:::tryit Lab 6: Check which machine you are on

```bash lab
echo "Before srun, on: $(hostname)"                  # print the name of the machine you are on now ($(...) runs the command inside and inserts its output)
srun --partition=short --time=00:01:00 hostname   # run hostname on a compute node (short queue, 1 minute)
```

The first line shows the login node. The second line (from `srun`) shows a compute node. The two names must be different.

:::

:::tip
To get a GPU interactively, use `srun --partition=gpu --gres=gpu:1 --time=00:30:00 --pty bash`, then run `nvidia-smi`.
:::
