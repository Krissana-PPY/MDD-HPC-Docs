---
title: Use software with modules
description: module avail / load / list / purge and choosing a version
---

Some programs (for example MPI) are installed for everyone but are not enabled automatically. You **load** them when you need them with the `module` command.

:::note Cannot find a module for the program you need?
The cluster provides only a few modules (such as OpenMPI). If you cannot find the program you need, install it yourself in your home with [conda](/guide/conda) or run it with [Apptainer](/guide/apptainer), and then [make your own module](#make-your-own-module) so it is easy to use.
:::

| Command | What it does |
|---|---|
| `module avail` | List the available modules |
| `module load NAME` | Load a module (adds the program's path to your environment) |
| `module list` | Show the loaded modules |
| `module unload NAME` | Remove one module |
| `module purge` | Remove all modules (start clean) |

:::tryit Lab 10: Explore modules

```bash
module avail  # list the modules available to load
module load mpi/openmpi-x86_64  # load the OpenMPI module
module list  # show the modules loaded now
which mpirun            # the path changes after loading (which = show where a command is located)
module purge  # unload all modules
```

:::

## Load modules in the job script too

A job starts with a fresh environment, so always load modules inside the job script (what you loaded on the login node does not carry over to the job).

```bash
#!/bin/bash
#SBATCH --partition=cpu  # submit to the cpu queue (partition)
#SBATCH --ntasks=4  # request 4 tasks (MPI processes)
#SBATCH --time=00:10:00  # maximum run time 10 minutes

module purge  # unload all modules
module load mpi/openmpi-x86_64  # load the OpenMPI module
mpirun -np $SLURM_NTASKS ./my_mpi_program  # run the MPI program; -np = number of processes (the number of tasks requested)
```

## Make your own module

`module` is only a "switch" that sets up your environment, for example by adding a program's folder to `PATH`. It does not install the program. So the administrators do not have to make a module for every program: if a program is already in your own home (installed with conda, compiled by you, or a ready-made program you downloaded), you can write a module for your own use. The program must already be in a folder that you can read and run.

The example below uses a program called `mytool`, version 1.0, installed in `~/apps/mytool/1.0`.

**Step 1: create a folder for the modulefile** (the folder name is the module name)

```bash
mkdir -p ~/modulefiles/mytool   # create the folder ~/modulefiles/mytool (-p also creates parent folders)
nano ~/modulefiles/mytool/1.0   # create a file named 1.0 (the file name is the version) and open it in nano
```

**Step 2: write the file** (this file is called a modulefile and is written in the Tcl language)

```tcl
#%Module1.0
module-whatis "mytool 1.0, installed by me"
set root $env(HOME)/apps/mytool/1.0
prepend-path PATH $root/bin
prepend-path LD_LIBRARY_PATH $root/lib
```

| Line | Meaning |
|---|---|
| `#%Module1.0` | The very first line of a modulefile. It says this is a module file, and must be written exactly like this. |
| `module-whatis "..."` | A short description of the module, shown by `module whatis mytool/1.0` |
| `set root $env(HOME)/apps/mytool/1.0` | Sets the variable `root` to where the program is installed (`$env(HOME)` is your home folder) |
| `prepend-path PATH $root/bin` | Adds the `bin` folder to the front of `PATH`, so you can type the command name without its location |
| `prepend-path LD_LIBRARY_PATH $root/lib` | Lets the program find its own libraries (only needed if the program has a `lib` folder) |

**Step 3: tell module about your folder, then use it**

```bash
module use ~/modulefiles   # add ~/modulefiles to the places module searches
module avail               # you should now see mytool/1.0 in the list
module load mytool/1.0     # load the module, which sets PATH as you wrote it
which mytool               # show where the command is; it should be under ~/apps/mytool/1.0/bin
```

**In a job script:** run `module use` in the script too, because a job starts with a fresh environment.

```bash
#!/bin/bash
#SBATCH --partition=cpu  # send to the cpu queue
#SBATCH --time=00:10:00  # time limit of 10 minutes

module use $HOME/modulefiles  # let module know about your folder
module load mytool/1.0        # load your program
mytool --version              # use the program
```

:::tryit Lab: Make your own program and module

Try it with a pretend program called `hello` (a very short script) to see how a module works.

```bash
mkdir -p ~/apps/hello/1.0/bin ~/modulefiles/hello   # create the program's folder and the modulefile's folder
cat > ~/apps/hello/1.0/bin/hello <<'EOF'            # write the lines below, up to EOF, into the program file hello
#!/bin/bash
echo "Hello from my own hello program"
EOF
chmod +x ~/apps/hello/1.0/bin/hello                 # make the hello file executable
cat > ~/modulefiles/hello/1.0 <<'EOF'               # write the lines below, up to EOF, into the modulefile
#%Module1.0
module-whatis "A hello program for practice"
prepend-path PATH $env(HOME)/apps/hello/1.0/bin
EOF
module use ~/modulefiles                            # let module know about your modulefile folder
module load hello/1.0                               # load the module
hello                                               # run the program (you can type its name because it is on PATH now)
module unload hello/1.0                             # unload the module
```

What you should see: `hello` prints "Hello from my own hello program", and after `module unload`, typing `hello` again reports that the command was not found. When you have finished, clean up with `rm -r ~/apps/hello ~/modulefiles/hello`.

:::

## No module for what you need?

1. Install it yourself in your home with [conda](/guide/conda); you do not have to wait for the administrators.
2. Use an [Apptainer container](/guide/apptainer) that comes with the program.
3. Make your own module, as described above.
4. If many people need the program, ask the administrators to install it with the "Request additional software" form on the home page.
