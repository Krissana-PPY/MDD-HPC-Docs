---
title: Job array (รันซ้ำหลายชุดข้อมูล)
description: ส่งงานเดียวที่แตกเป็นหลายงานย่อย ใช้ SLURM_ARRAY_TASK_ID เลือกข้อมูลแต่ละชุด
---

มีไฟล์ข้อมูล 100 ไฟล์ ต้องรันโปรแกรมเดียวกันกับทุกไฟล์? อย่าส่ง `sbatch` 100 ครั้ง ใช้ **array**: ส่งครั้งเดียว Slurm สร้างงานย่อยให้ แต่ละตัวได้เลขลำดับต่างกันใน `$SLURM_ARRAY_TASK_ID`

::arrayflow

```bash
#SBATCH --array=1-10        # งานย่อยเลข 1 ถึง 10
#SBATCH --array=1-100%5     # 100 งาน แต่รันพร้อมกันไม่เกิน 5 (ไม่ให้ยึดทั้งเครื่อง)
#SBATCH --array=2,5,9       # เฉพาะเลขที่ระบุ
```

| ตัวแปร / ตัวแทน | ค่า |
|---|---|
| `$SLURM_ARRAY_TASK_ID` | เลขลำดับของงานย่อยนี้ |
| `$SLURM_ARRAY_JOB_ID` | Job ID หลัก (เท่ากันทุกงานย่อย) |
| `%A` / `%a` ในชื่อไฟล์ | Job ID หลัก / เลขลำดับ |

:::tryit Lab 7: ประมวลผล 5 ไฟล์ด้วย array

```bash lab
mkdir -p ~/hpc-lab/array/data && cd ~/hpc-lab/array             # สร้างโฟลเดอร์ (-p: สร้างโฟลเดอร์แม่ให้ด้วย) แล้วเข้าไปที่ ~/hpc-lab/array
for i in 1 2 3 4 5; do seq 1 $((i*10)) > data/in_$i.txt; done   # สร้างไฟล์ข้อมูล 5 ไฟล์ seq พิมพ์เลข 1 ถึง i*10 และ > บันทึกลง data/in_i.txt
cat > sum.sh <<'EOF'                                           # เขียนบรรทัดถัดไปจนถึงบรรทัด EOF ลงในไฟล์ sum.sh
#!/bin/bash
#SBATCH --job-name=sum
#SBATCH --partition=short
#SBATCH --time=00:02:00
#SBATCH --array=1-5
#SBATCH --output=sum_%A_%a.out

FILE=data/in_${SLURM_ARRAY_TASK_ID}.txt
echo "งานย่อย $SLURM_ARRAY_TASK_ID อ่าน $FILE"
awk '{s+=$1} END {print "ผลรวม =", s}' "$FILE"
EOF
sbatch sum.sh                                                  # ส่งสคริปต์ Slurm จะสร้างงานย่อย 5 งาน
cat sum_*_3.out                                                # แสดงผลของงานย่อยที่ 3 (* แทน Job ID หลัก)
```

ความหมายของบรรทัดใน `sum.sh`

| บรรทัด | ความหมาย |
|---|---|
| `#SBATCH --job-name=sum` | ตั้งชื่องานว่า `sum` |
| `#SBATCH --partition=short` | ใช้พาร์ติชัน `short` |
| `#SBATCH --time=00:02:00` | จำกัดเวลางานย่อยละ 2 นาที |
| `#SBATCH --array=1-5` | สร้างงานย่อยเลข 1 ถึง 5 |
| `#SBATCH --output=sum_%A_%a.out` | ไฟล์ผลลัพธ์ชื่อ `sum_<Job ID หลัก>_<เลขลำดับ>.out` แยกตามงานย่อย |
| `FILE=data/in_${SLURM_ARRAY_TASK_ID}.txt` | สร้างชื่อไฟล์จากเลขลำดับของงานย่อย (งานย่อยที่ 3 ได้ `data/in_3.txt`) |
| `echo "งานย่อย ... อ่าน $FILE"` | พิมพ์ว่างานย่อยใดอ่านไฟล์ใด |
| `awk '{s+=$1} END {print "ผลรวม =", s}' "$FILE"` | `awk` บวกค่าในคอลัมน์แรกของทุกบรรทัด (`s+=$1`) แล้วเมื่อจบไฟล์ (`END`) พิมพ์ผลรวม |

ไฟล์ `in_3.txt` มีเลข 1 ถึง 30 จึงได้ผลรวม `465` ไฟล์ output มี 5 ไฟล์ ตั้งชื่อ `sum_<JobID>_<เลขลำดับ>.out`

:::

## เลือกไฟล์จากรายชื่อ

เมื่อชื่อไฟล์ไม่เป็นตัวเลขเรียงกัน ให้ทำรายชื่อไว้แล้วดึงบรรทัดที่ N

```bash
ls data/*.fastq > files.txt                              # แสดงรายชื่อไฟล์ .fastq ทั้งหมดใน data/ (* แทนชื่อใดก็ได้) แล้วบันทึกลง files.txt บรรทัดละไฟล์
# ในสคริปต์:                                             # (บรรทัดถัดไปอยู่ในสคริปต์งาน)
FILE=$(sed -n "${SLURM_ARRAY_TASK_ID}p" files.txt)       # sed -n "Np" พิมพ์เฉพาะบรรทัดที่ N โดย N คือเลขลำดับของงานย่อย แต่ละงานย่อยจึงได้ชื่อไฟล์ไม่ซ้ำกัน
```

## ควบคุมทั้ง array

```bash
squeue -u $USER                 # แสดงเฉพาะงานของคุณ (-u = ผู้ใช้ $USER คือชื่อผู้ใช้ของคุณ) งานย่อยแสดงเป็น 1234_1, 1234_2, ...
scancel 1234                    # ยกเลิกทั้ง array
scancel 1234_3                  # ยกเลิกเฉพาะงานย่อยที่ 3
```
