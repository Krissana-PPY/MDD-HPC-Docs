---
title: เขียน job script
description: โครงสร้างสคริปต์งาน ตาราง #SBATCH ทุกตัวเลือก และตัวแปร %j, $SLURM_JOB_ID
---

**Job script** คือไฟล์ข้อความ (shell script) สองส่วน: บรรทัด `#SBATCH` ที่ "ขอทรัพยากร" และคำสั่งที่ "ทำงานจริง"

```bash
#!/bin/bash
#SBATCH --job-name=analysis
#SBATCH --partition=cpu
#SBATCH --nodes=1
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=4
#SBATCH --mem=16G
#SBATCH --time=02:00:00
#SBATCH --output=%x_%j.out
#SBATCH --error=%x_%j.err

set -euo pipefail
module purge
source /opt/conda/etc/profile.d/conda.sh
conda activate myenv

python3 analyze.py
```

### อธิบายทีละบรรทัด

| บรรทัด | ความหมาย |
|---|---|
| `#!/bin/bash` | บรรทัดแรกสุดของสคริปต์ (เรียกว่า shebang) บอกระบบว่าให้ใช้โปรแกรม bash อ่านและรันไฟล์นี้ ต้องอยู่บรรทัดแรกเสมอ |
| `#SBATCH --job-name=analysis` | ตั้งชื่องานให้หาเจอง่ายในรายการงาน และใช้เป็นตัวแทน `%x` ในชื่อไฟล์ผลลัพธ์ |
| `#SBATCH --partition=cpu` | เลือกคิว (พาร์ติชัน) `cpu` |
| `#SBATCH --nodes=1` | ขอเครื่อง 1 เครื่อง |
| `#SBATCH --ntasks=1` | ขอ 1 task (1 โปรเซส) |
| `#SBATCH --cpus-per-task=4` | ขอ CPU 4 คอร์สำหรับ task นั้น |
| `#SBATCH --mem=16G` | ขอ RAM รวม 16 GB |
| `#SBATCH --time=02:00:00` | กำหนดเวลาสูงสุด 2 ชั่วโมง หากเกินระบบจะหยุดงาน |
| `#SBATCH --output=%x_%j.out` | เก็บข้อความปกติของโปรแกรมในไฟล์ `ชื่องาน_JobID.out` |
| `#SBATCH --error=%x_%j.err` | เก็บข้อความผิดพลาดในไฟล์ `ชื่องาน_JobID.err` |
| `set -euo pipefail` | ทำให้สคริปต์รัดกุมขึ้น: `-e` หยุดทันทีเมื่อมีคำสั่งล้มเหลว, `-u` ถือว่าการใช้ตัวแปรที่ยังไม่ได้กำหนดค่าเป็นข้อผิดพลาด, `-o pipefail` ถ้าคำสั่งใดในท่อ (`\|`) ล้มเหลว ให้ถือว่าทั้งบรรทัดล้มเหลว |
| `module purge` | ล้างโมดูลซอฟต์แวร์ที่โหลดค้างอยู่ เพื่อเริ่มจากสภาพแวดล้อมที่สะอาด |
| `source /opt/conda/etc/profile.d/conda.sh` | โหลดคำสั่งของ conda เข้ามาในสคริปต์ เพื่อให้ใช้ `conda activate` ได้ |
| `conda activate myenv` | เปิดใช้ conda environment ชื่อ `myenv` |
| `python3 analyze.py` | คำสั่งที่ทำงานจริง ให้เปลี่ยนเป็นโปรแกรมของคุณ |

บรรทัด `#SBATCH` ทั้งหมดเป็นคำขอทรัพยากรที่ Slurm อ่านก่อนเริ่มงาน สำหรับ bash แล้วเป็นเพียงความคิดเห็น (ขึ้นต้นด้วย `#`) จึงไม่ทำอะไร

:::caution
บรรทัด `#SBATCH` ต้องอยู่ติดกันที่ **ส่วนบนสุด ก่อนคำสั่งใดๆ** และเขียนติดกัน `--time=02:00:00` ไม่มีช่องว่างรอบ `=` ส่วนคำอธิบายหลัง `#` ท้ายบรรทัดใช้ได้
:::

## ตัวเลือก #SBATCH ที่ใช้บ่อย

| ตัวเลือก | ย่อ | ความหมาย | ตัวอย่าง |
|---|---|---|---|
| `--job-name` | `-J` | ชื่องาน | `--job-name=align` |
| `--partition` | `-p` | คิวที่ใช้ (`short`, `cpu`, `gpu`) | `--partition=cpu` |
| `--nodes` | `-N` | จำนวนเครื่อง (งานปกติ = 1) | `--nodes=1` |
| `--ntasks` | `-n` | จำนวน task (MPI) | `--ntasks=1` |
| `--cpus-per-task` | `-c` | คอร์ต่อ task | `--cpus-per-task=8` |
| `--mem` | | RAM **รวมต่อ node** (`G` หรือ `M`) | `--mem=32G` |
| `--mem-per-cpu` | | RAM ต่อคอร์ (ใช้แทน `--mem`) | `--mem-per-cpu=4G` |
| `--time` | `-t` | เวลาสูงสุด `HH:MM:SS` หรือ `D-HH:MM:SS` | `--time=1-12:00:00` (1 วัน 12 ชม.) |
| `--gres` | | ทรัพยากรพิเศษ (GPU) | `--gres=gpu:1` |
| `--output` | `-o` | ไฟล์เก็บข้อความปกติของโปรแกรม | `--output=%x_%j.out` |
| `--error` | `-e` | ไฟล์เก็บข้อความ error (ไม่ใส่ = รวมกับ output) | `--error=%x_%j.err` |
| `--array` | `-a` | ส่งหลายงานในครั้งเดียว ([อ่านต่อ](/slurm/arrays)) | `--array=1-10` |
| `--mail-type` / `--mail-user` | | แจ้งเตือนอีเมลเมื่อ `END,FAIL` (ถ้าระบบเปิดใช้) | `--mail-type=END,FAIL` |
| `--dependency` | `-d` | รอให้งานอื่นจบก่อน | `--dependency=afterok:1234` |
| `--chdir` | `-D` | โฟลเดอร์ทำงาน (ค่าเริ่มต้น = โฟลเดอร์ที่ส่งงาน) | `--chdir=/home/me/proj` |

`--mem` ใช้หน่วย `G` ลงท้าย ถ้าไม่ใส่หน่วยหมายถึง MB เช่น `--mem=4000` = 4000 MB

## ตัวแทนในชื่อไฟล์ (ใช้ใน --output / --error)

| ตัวแทน | แทนด้วย | เช่น |
|---|---|---|
| `%j` | Job ID | `1234` |
| `%x` | ชื่องาน | `analysis` |
| `%u` | ชื่อผู้ใช้ | `user1` |
| `%A` / `%a` | Job ID หลัก / เลขลำดับใน array | `1234` / `7` |

ไฟล์ output จะถูกสร้างที่โฟลเดอร์ที่คุณสั่ง `sbatch` (เว้นแต่ระบุ path เต็ม) และ **โฟลเดอร์ปลายทางต้องมีอยู่แล้ว** ไม่เช่นนั้นงานจะล้มโดยไม่มีไฟล์ log

## ตัวแปรที่ Slurm ให้ในสคริปต์

ใช้ในส่วนคำสั่ง (ไม่ใช่ในบรรทัด `#SBATCH`) เช่น `echo $SLURM_JOB_ID`

| ตัวแปร | ค่า |
|---|---|
| `SLURM_JOB_ID` | เลข Job ID |
| `SLURM_JOB_NAME` | ชื่องาน |
| `SLURM_SUBMIT_DIR` | โฟลเดอร์ที่ส่งงาน |
| `SLURM_CPUS_PER_TASK` | จำนวนคอร์ที่ได้รับต่อ task |
| `SLURM_NTASKS` | จำนวน task |
| `SLURM_JOB_NODELIST` | ชื่อเครื่องที่ได้ |
| `SLURM_ARRAY_TASK_ID` | เลขลำดับ (เฉพาะ array job) |
| `SLURM_MEM_PER_NODE` | RAM ที่ขอ (MB) |

ตัวอย่างการส่งต่อจำนวนคอร์ให้โปรแกรมที่ใช้หลายเธรด

```bash
export OMP_NUM_THREADS=$SLURM_CPUS_PER_TASK   # OpenMP / NumPy: บอกโปรแกรมให้ใช้จำนวนเธรดเท่ากับจำนวนคอร์ที่ได้รับ
bwa mem -t "$SLURM_CPUS_PER_TASK" ref.fa reads.fq > out.sam   # bwa mem จัดเรียงลำดับ reads.fq เทียบกับ ref.fa  -t = จำนวนเธรด  > บันทึกผลลงไฟล์ out.sam
```

:::tryit Lab 4: ดูว่า Slurm ให้อะไรเรา

```bash lab
mkdir -p ~/hpc-lab/vars && cd ~/hpc-lab/vars   # สร้างโฟลเดอร์ (-p: สร้างโฟลเดอร์แม่ให้ด้วย) แล้วเข้าไป
cat > vars.sh <<'EOF'                         # เขียนบรรทัดถัดไปจนถึงบรรทัด EOF ลงในไฟล์ vars.sh
#!/bin/bash
#SBATCH --job-name=vars
#SBATCH --partition=short
#SBATCH --cpus-per-task=2
#SBATCH --mem=1G
#SBATCH --time=00:02:00
#SBATCH --output=%x_%j.out

echo "job id    : $SLURM_JOB_ID"
echo "job name  : $SLURM_JOB_NAME"
echo "cpus      : $SLURM_CPUS_PER_TASK"
echo "submit dir: $SLURM_SUBMIT_DIR"
echo "node      : $(hostname)"
EOF
sbatch vars.sh                                # ส่งสคริปต์
cat vars_*.out                                # แสดงไฟล์ผลลัพธ์ (* แทน Job ID)
```

ความหมายของบรรทัดใน `vars.sh` (ตัวเลือก `#SBATCH` เหมือนในตารางด้านบน)

| บรรทัด | ความหมาย |
|---|---|
| `#SBATCH --job-name=vars` ... `--output=%x_%j.out` | ชื่อ `vars` พาร์ติชัน `short` 2 คอร์ต่อ task RAM 1 GB เวลา 2 นาที ไฟล์ผลลัพธ์ `vars_<Job ID>.out` |
| `echo "job id    : $SLURM_JOB_ID"` | พิมพ์เลข Job ID |
| `echo "job name  : $SLURM_JOB_NAME"` | พิมพ์ชื่องาน |
| `echo "cpus      : $SLURM_CPUS_PER_TASK"` | พิมพ์จำนวนคอร์ที่ได้รับต่อ task |
| `echo "submit dir: $SLURM_SUBMIT_DIR"` | พิมพ์โฟลเดอร์ที่ส่งงาน |
| `echo "node      : $(hostname)"` | พิมพ์ชื่อเครื่องคำนวณที่รันงาน |

ตัวเลข `cpus` ต้องเป็น `2` ตรงกับที่ขอ ลองเปลี่ยนเป็น `--cpus-per-task=4` แล้วส่งใหม่

:::

## ตรวจสคริปต์ก่อนส่งจริง

```bash
sbatch --test-only my_job.sh    # --test-only: ตรวจกฎและประมาณเวลาเริ่ม โดยไม่ส่งงานจริง my_job.sh คือสคริปต์ของคุณ
```

ไม่อยากเขียนเอง? ใช้ [เครื่องมือสร้างสคริปต์](/start/builder)
