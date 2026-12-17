---
title: Containers with Apptainer
description: Pull images from Docker Hub, run them on the cluster, and use the GPU with --nv
---

**Apptainer** (formerly Singularity) runs containers on the cluster without administrator rights. It is a good choice when a program is hard to install, or when a Docker image already exists. A container is a single `.sif` file.

| Command | What it does |
|---|---|
| `apptainer pull docker://python:3.12-slim` | Pull a Docker image as a `.sif` file |
| `apptainer exec image.sif COMMAND` | Run a single command in the container |
| `apptainer shell image.sif` | Open a shell in the container |
| `--bind /real/path:/path/in/container` | Mount a folder inside the container |
| `--nv` | Make the GPU available inside the container |

Your `/home` is mounted into the container automatically.

:::tryit Lab 12: Run Python from a container

```bash
mkdir -p ~/containers && cd ~/containers  # create the containers folder (-p = no error if it exists), then enter it
apptainer pull python312.sif docker://python:3.12-slim  # download the image from Docker Hub and save it as python312.sif
apptainer exec python312.sif python3 -c "import sys; print('Python', sys.version.split()[0], 'in container')"  # run python3 inside the container; -c is followed by the code to run (prints the Python version)
apptainer exec python312.sif cat /etc/os-release | head -2    # the system inside, not Rocky (head -2 = show only the first 2 lines)
```

The `pull` step takes a while, and the file is large (several hundred MB). Keep it in `~/containers` and delete it when you no longer need it, because it counts toward your quota.

:::

## Use it in a job script

```bash
#!/bin/bash
#SBATCH --job-name=apptainer-job  # job name
#SBATCH --partition=cpu  # submit to the cpu queue (partition)
#SBATCH --cpus-per-task=8  # request 8 CPU cores
#SBATCH --mem=32G  # request 32 GB of memory
#SBATCH --time=04:00:00  # maximum run time 4 hours (hh:mm:ss)
#SBATCH --output=%x_%j.out  # output file: jobname_jobid.out

IMAGE=$HOME/containers/python312.sif  # store the image path in the variable IMAGE

apptainer exec \
  --bind $HOME/data:/data,$HOME/results:/results \
  "$IMAGE" python3 /data/script.py
```

| Line | Meaning |
|---|---|
| `apptainer exec \` | run a command inside the container (a trailing `\` means the command continues on the next line) |
| `--bind $HOME/data:/data,$HOME/results:/results \` | make your `data` and `results` folders appear in the container as `/data` and `/results` (format `real:inside-container`, pairs separated by commas) |
| `"$IMAGE" python3 /data/script.py` | use the image stored in the variable `IMAGE` and run `python3 /data/script.py` inside it |

### GPU

```bash
#SBATCH --partition=gpu  # submit to the gpu queue (partition)
#SBATCH --gres=gpu:1  # request 1 GPU
...  # (the rest of the script)
apptainer exec --nv "$HOME/containers/pytorch.sif" python3 train.py  # run train.py inside the container; --nv passes the GPU into the container
```

:::note
If `pull` is slow or fills your disk space, move the cache to a location with more room: `export APPTAINER_CACHEDIR=/scratch/$USER/apptainer-cache` (on a compute node), or clear the cache with `apptainer cache clean`.
:::
