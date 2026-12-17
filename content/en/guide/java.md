---
title: Java
description: Compile and run Java programs with OpenJDK 25 and submit them as Slurm jobs
---

## What it is

Java is a programming language where you write code in a `.java` file, compile it with `javac` into a `.class` file, and run it with `java`. On the cluster OpenJDK 25 is the default, and versions 17 and 8 are also installed (switching versions needs administrator rights; ask the system administrators if you need another version).

:::note The Java compiler (`javac`) is installed on the compute nodes only
The Java compiler (`javac`) is not available on the login node. To try the commands on this page, get a compute node first.

```bash
srun --partition=short --cpus-per-task=2 --mem=4G --time=00:30:00 --pty bash   # an interactive compute node: short queue, 2 CPUs, 4 GB RAM, 30 minutes; --pty bash = open a shell you type in
```

Type `exit` when you are done, to give the machine back. Jobs submitted with `sbatch` already run on a compute node, so they do not need this step.
:::

## Check the version

```bash
java -version    # show the Java version that runs programs (25)
javac -version   # show the version of the Java compiler
```

## Basic usage

Create a file with `nano Hello.java` and paste this text (the file name must match the class name, `Hello`)

```java file=Hello.java
public class Hello {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i <= 100; i++) {
            sum += i;
        }
        System.out.println("1+2+...+100 = " + sum);
    }
}
```

| Line | Meaning |
|---|---|
| `public class Hello {` | declares a class called `Hello`; the name must match the file name `Hello.java` |
| `public static void main(String[] args) {` | the entry point of a Java program; it starts running here |
| `int sum = 0;` | makes an integer variable `sum` starting at 0 |
| `for (int i = 1; i <= 100; i++) {` | loops with `i` going from 1 to 100 |
| `sum += i;` | adds `i` to `sum` |
| `System.out.println(...)` | prints the text and a new line |

```bash
javac Hello.java   # compile; this produces the file Hello.class
java Hello         # run the program (use the class name, without .class)
java Hello.java    # another way: compile and run a single file in one step
```

## Run it as a Slurm job

```bash
#!/bin/bash
#SBATCH --job-name=javajob        # job name
#SBATCH --partition=cpu           # the cpu queue
#SBATCH --ntasks=1                # 1 task
#SBATCH --cpus-per-task=1         # 1 core
#SBATCH --mem=2G                  # 2 GB of RAM
#SBATCH --time=00:05:00           # at most 5 minutes
#SBATCH --output=javajob_%j.out   # output file (%j is the Job ID)

cd "$SLURM_SUBMIT_DIR"            # go back to the folder where you ran sbatch
javac Hello.java                  # compile
java Hello                        # run the program
```

Save it as `java.sh` and submit it with one command

```bash
sbatch java.sh   # send the job to the queue
```

:::tryit Lab: Compile and run a Java program

1. Go to the working folder and compile the `Hello.java` above

   ```bash lab
   cd ~/hpc-lab       # go to the working folder
   javac Hello.java   # compile; this makes Hello.class
   ls Hello.class     # check that the .class file exists
   ```

2. Run the program

   ```bash lab
   java Hello   # run the program
   ```

What you should see: step 1 shows the name `Hello.class`; step 2 prints

```text
1+2+...+100 = 5050
```

If you change `100` to another number, compile again with `javac` before running.

:::

:::tip Match Java's memory to your job
By default Java sizes its memory from the size of the machine. In a job that asks for little `--mem`, set your own ceiling, for example `java -Xmx1g Hello` (`-Xmx1g` means a maximum heap of 1 GB), and keep it below the `--mem` you requested.
:::

:::caution Pitfalls
- Never run heavy computation on the login node; submit it as a Slurm job.
- The `.class` and `.jar` files you create live in your home and count toward the 300 GB quota.
:::

See all software at [Available software](/software/installed).
