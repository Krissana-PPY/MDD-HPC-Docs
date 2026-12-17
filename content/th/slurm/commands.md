---
title: คำสั่ง Slurm พื้นฐาน
description: sbatch, squeue, scancel, sinfo, sacct, seff พร้อมวิธีอ่านผล
---

| คำสั่ง | ทำอะไร |
|---|---|
| `sbatch script.sh` | ส่งงานเข้าคิว |
| `squeue -u $USER` | ดูงานของฉันที่ยังรอ/รันอยู่ |
| `scancel JOBID` | ยกเลิกงาน |
| `sinfo` | ดูสถานะพาร์ติชันและเครื่อง |
| `sacct -j JOBID` | ดูประวัติและทรัพยากรที่ใช้จริงของงานที่จบแล้ว |
| `scontrol show job JOBID` | รายละเอียดทั้งหมดของงาน (เหตุผลที่ยังรอ เวลาเริ่มโดยประมาณ) |
| `srun` | รันคำสั่งบนเครื่องคำนวณ ([อ่านต่อ](/slurm/interactive)) |

## squeue: อ่านคอลัมน์

```text
 JOBID PARTITION     NAME     USER ST       TIME  NODES NODELIST(REASON)
  1234       cpu analysis    user1  R      12:03      1 compute01
  1235       gpu    train    user1 PD       0:00      1 (Resources)
```

| คอลัมน์ | ความหมาย |
|---|---|
| `ST` | สถานะ `R` กำลังรัน, `PD` รอคิว, `CG` กำลังจบ |
| `TIME` | เวลาที่รันไปแล้ว |
| `NODELIST(REASON)` | งานที่รันแล้ว: ชื่อเครื่อง / งานที่รออยู่: **เหตุผลที่ยังไม่เริ่ม** |

```bash
squeue -u $USER -o "%.8i %.9P %.12j %.2t %.10M %R"   # -o กำหนดคอลัมน์เอง: i = Job ID, P = พาร์ติชัน, j = ชื่องาน, t = สถานะ, M = เวลาที่ใช้, R = เหตุผล/ชื่อเครื่อง ตัวเลขคือความกว้าง
squeue -u $USER --start                               # -u แสดงเฉพาะงานของคุณ --start แสดงเวลาเริ่มโดยประมาณ (เป็นแค่ค่าประมาณ)
```

## sinfo: สถานะเครื่อง

```bash
sinfo                  # สรุปตามพาร์ติชัน
sinfo -N -l            # -N: แสดงทีละเครื่อง (node) -l: แสดงแบบยาว มีคอลัมน์มากขึ้น
```

คอลัมน์ `STATE`: `idle` ว่าง, `mix` ใช้บางส่วน, `alloc` เต็ม, `drain`/`down` ปิดซ่อม/มีปัญหา

## sacct: ประวัติและการใช้ทรัพยากรจริง

```bash
sacct -u $USER --starttime today --format=JobID,JobName,Partition,State,Elapsed,MaxRSS,ExitCode
```

| ส่วนของคำสั่ง | ความหมาย |
|---|---|
| `-u $USER` | เฉพาะงานของคุณเอง |
| `--starttime today` | เฉพาะงานที่เริ่มในวันนี้ |
| `--format=...` | คอลัมน์ที่ต้องการแสดง คั่นด้วยจุลภาค (อธิบายในตารางถัดไป) |

| คอลัมน์ | ใช้ตรวจอะไร |
|---|---|
| `State` | จบแบบไหน (`COMPLETED`, `FAILED`, `TIMEOUT`, `OUT_OF_MEMORY`) |
| `Elapsed` | เวลาที่ใช้จริง เทียบกับ `--time` ที่ขอ |
| `MaxRSS` | RAM ที่ใช้สูงสุดจริง เทียบกับ `--mem` ที่ขอ |
| `ExitCode` | `0:0` = สำเร็จ ตัวเลขแรก ≠ 0 = โปรแกรมล้ม, ตัวเลขหลัง = สัญญาณที่ฆ่า |

ใช้ `Elapsed` และ `MaxRSS` ปรับการขอครั้งต่อไปให้ **ใกล้ค่าจริง เผื่อเพิ่มประมาณ 20%** งานจะได้คิวเร็วขึ้น

```bash
seff JOBID       # แทน JOBID ด้วยเลขงานของคุณ สรุปประสิทธิภาพ: CPU ใช้เต็มไหม RAM ใช้กี่ %  (ถ้ามีติดตั้ง)
```

:::tryit Lab 5: ส่ง ดู ยกเลิก

```bash lab
mkdir -p ~/hpc-lab/cmds && cd ~/hpc-lab/cmds      # สร้างโฟลเดอร์ (-p: สร้างโฟลเดอร์แม่ให้ด้วย) แล้วเข้าไป
cat > sleepy.sh <<'EOF'                          # เขียนบรรทัดถัดไปจนถึงบรรทัด EOF ลงในไฟล์ sleepy.sh
#!/bin/bash
#SBATCH --job-name=sleepy
#SBATCH --partition=short
#SBATCH --time=00:05:00
#SBATCH --output=sleepy_%j.out
echo "เริ่ม $(date +%T)"
sleep 120
echo "จบ $(date +%T)"
EOF
JOB=$(sbatch --parsable sleepy.sh)               # ส่งงาน แล้วเก็บเลข Job ID ที่พิมพ์ออกมาไว้ในตัวแปร JOB
echo "ส่งแล้ว Job ID = $JOB"                      # พิมพ์เลข Job ID
squeue -u $USER                                  # ดูงานของคุณในคิว
scancel $JOB                                     # ยกเลิกงานนั้น
echo "ยกเลิกแล้ว"                                  # พิมพ์ข้อความ
```

ความหมายของบรรทัดใน `sleepy.sh`

| บรรทัด | ความหมาย |
|---|---|
| `#SBATCH --job-name=sleepy` | ตั้งชื่องานว่า `sleepy` |
| `#SBATCH --partition=short` | ใช้พาร์ติชัน `short` |
| `#SBATCH --time=00:05:00` | จำกัดเวลา 5 นาที |
| `#SBATCH --output=sleepy_%j.out` | ไฟล์ผลลัพธ์ชื่อ `sleepy_<Job ID>.out` |
| `echo "เริ่ม $(date +%T)"` | พิมพ์เวลาเริ่ม (`date +%T` ให้เวลาแบบ ชั่วโมง:นาที:วินาที) |
| `sleep 120` | รอ 120 วินาที เพื่อให้งานอยู่ในคิวนานพอที่จะมองเห็น |
| `echo "จบ $(date +%T)"` | พิมพ์เวลาจบ |

`--parsable` ทำให้ `sbatch` พิมพ์เฉพาะเลข Job ID เหมาะกับการเก็บใส่ตัวแปรในสคริปต์ จากนั้นรัน `sacct -j $JOB` จะเห็นสถานะ `CANCELLED`

:::

## เงื่อนไขที่ควรจำ

- `scancel -u $USER` ยกเลิก **ทุกงาน** ของคุณ ใช้ด้วยความระมัดระวัง
- งานที่จบแล้วจะหายจาก `squeue` ทันที ใช้ `sacct` ดูย้อนหลัง
- ผู้ใช้อื่นจะเห็นงานของคุณในคิว แต่ในพอร์ทัลชื่อจะถูกปิดบังบางส่วน
