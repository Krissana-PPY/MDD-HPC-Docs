---
title: Python with conda
description: Create your own environment, install packages, and use it in a job script
---

The system Python (3.9) is used by the operating system itself, so **do not modify it**. Create your own **environment** with Miniconda (installed at `/opt/conda`). This lets you use the Python version and packages you need without affecting other users.

## Enable conda for the first time

```bash
source /opt/conda/etc/profile.d/conda.sh  # load the conda commands into the current shell
conda --version  # show the conda version (if it prints, conda works)
```

(To enable it automatically every time you log in, run `/opt/conda/bin/conda init bash`, then log in again.)

## Create and use an environment

:::note Packages come from conda-forge
On this cluster conda downloads packages from **conda-forge**, the free community channel, by default. You do not need to add any channel option or accept any terms.
:::

| Command | What it does |
|---|---|
| `conda create -n myenv python=3.12 -y` | Create an environment named `myenv` |
| `conda activate myenv` | Enter it (`(myenv)` appears at the start of the prompt) |
| `conda install numpy pandas -y` | Install packages from conda |
| `pip install requests` | Install from PyPI (only after activating) |
| `conda env list` | List all environments |
| `conda deactivate` | Leave the environment |
| `conda env remove -n myenv` | Delete it (frees the disk space) |

:::tryit Lab 11: Create your first environment

```bash
source /opt/conda/etc/profile.d/conda.sh  # load the conda commands into the current shell
conda create -n labenv python=3.12 numpy -y  # create an environment named labenv with Python 3.12 and numpy; -y = answer yes automatically
conda activate labenv  # enter the labenv environment
python -c "import numpy as np; print('numpy', np.__version__, 'found', np.arange(10).sum())"  # run one line of Python (-c): print the numpy version and the sum of 0..9
conda deactivate  # leave the environment
```

You should see `found 45` (the sum of 0..9). When you no longer need it, delete it with `conda env remove -n labenv -y`, because environments are stored in `~/.conda/envs` and count toward your [300 GB quota](/basics/storage).

:::

## Use it in a job script

```bash
#!/bin/bash
#SBATCH --job-name=py-analysis  # job name
#SBATCH --partition=cpu  # submit to the cpu queue (partition)
#SBATCH --cpus-per-task=4  # request 4 CPU cores
#SBATCH --mem=16G  # request 16 GB of memory
#SBATCH --time=02:00:00  # maximum run time 2 hours
#SBATCH --output=%x_%j.out  # output file: jobname_jobid.out

source /opt/conda/etc/profile.d/conda.sh   # required every time, before conda activate
conda activate myenv  # enter the myenv environment

python3 my_analysis.py  # run your Python script
```

:::tip Share an environment so others can reproduce it
`conda env export --from-history > environment.yml` saves the package list. Others can then recreate the environment with `conda env create -f environment.yml`.
:::
