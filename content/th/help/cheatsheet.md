---
title: สรุปคำสั่ง (Cheat sheet)
description: คำสั่ง Slurm, ไฟล์, ซอฟต์แวร์ และ #SBATCH ในหน้าเดียว
---

## Slurm

| ทำอะไร | คำสั่ง |
|---|---|
| ส่งงาน | `sbatch job.sh` |
| ตรวจสคริปต์โดยไม่ส่ง | `sbatch --test-only job.sh` |
| งานของฉัน | `squeue -u $USER` |
| ยกเลิก | `scancel JOBID` |
| เหตุผลที่ยังรอ / เวลาเริ่มโดยประมาณ | `squeue -u $USER --start` |
| สถานะเครื่อง | `sinfo` |
| ประวัติ + ทรัพยากรจริง | `sacct -j JOBID --format=JobID,State,Elapsed,MaxRSS` |
| รายละเอียดงาน | `scontrol show job JOBID` |
| คำสั่งเดียวบนเครื่องคำนวณ | `srun -p short -t 00:05:00 hostname` |
| เทอร์มินัลบนเครื่องคำนวณ | `srun -p short -c 2 --mem=4G -t 00:30:00 --pty bash` |
| ส่งงานแล้วเก็บ Job ID | `JOB=$(sbatch --parsable job.sh)` |
| ส่งงานต่อเมื่อสำเร็จ | `sbatch --dependency=afterok:$JOB next.sh` |

## หัวสคริปต์มาตรฐาน

```bash
#!/bin/bash
#SBATCH --job-name=NAME          # ชื่องาน
#SBATCH --partition=cpu          # short | cpu | gpu
#SBATCH --nodes=1               # จำนวนเครื่อง (node)
#SBATCH --ntasks=1               # จำนวนงานย่อย (process)
#SBATCH --cpus-per-task=4        # จำนวนแกน CPU ต่องานย่อย
#SBATCH --mem=16G                # หน่วยความจำ (RAM) ของทั้งงาน
#SBATCH --time=02:00:00          # [D-]HH:MM:SS
#SBATCH --gres=gpu:1             # เฉพาะคิว gpu
#SBATCH --output=%x_%j.out       # ไฟล์เก็บผลลัพธ์ปกติ %x ชื่องาน %j Job ID
#SBATCH --error=%x_%j.err        # ไฟล์เก็บข้อความผิดพลาด
```

บรรทัดแรก `#!/bin/bash` บอกระบบให้รันไฟล์ด้วย bash ต้องอยู่บรรทัดแรกและห้ามมีข้อความต่อท้าย ส่วนทุกบรรทัดที่ขึ้นต้นด้วย `#SBATCH` คือคำขอที่ส่งถึง Slurm

## พาร์ติชัน

| ชื่อ | เวลาสูงสุด | ใช้กับ |
|---|---|---|
| `short` | 2 ชั่วโมง | ทดสอบ |
| `cpu` | 7 วัน | งานทั่วไป (ค่าเริ่มต้น) |
| `gpu` | 4 วัน | งาน GPU |

## ซอฟต์แวร์

| ทำอะไร | คำสั่ง |
|---|---|
| เปิด conda | `source /opt/conda/etc/profile.d/conda.sh` |
| สร้าง / ใช้ env | `conda create -n e python=3.12 -y` / `conda activate e` |
| โหลดโมดูล | `module load mpi/openmpi-x86_64` |
| ดึง container | `apptainer pull docker://IMAGE:TAG` |
| รันใน container (GPU) | `apptainer exec --nv image.sif คำสั่ง` |

## ไฟล์และพื้นที่

| ทำอะไร | คำสั่ง |
|---|---|
| ขนาดโฟลเดอร์ | `du -sh ~/*` |
| ส่งขึ้น | `scp f.txt USER@%SSH_HOST%:~/` |
| ซิงก์โฟลเดอร์ | `rsync -avh --progress dir/ USER@%SSH_HOST%:~/dir/` |
| ดู log สด | `tail -f job_123.out` |
