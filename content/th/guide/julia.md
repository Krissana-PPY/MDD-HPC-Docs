---
title: Julia
description: ใช้ Julia 1.12 รันสคริปต์ ติดตั้งแพ็กเกจลงโฮม และส่งเป็นงาน Slurm
---

## คืออะไร

Julia เป็นภาษาสำหรับการคำนวณทางวิทยาศาสตร์ที่เขียนง่ายคล้าย Python แต่ทำงานเร็วใกล้เคียงภาษาที่คอมไพล์ เหมาะกับการจำลอง คณิตศาสตร์ และงานที่มีลูปจำนวนมาก

:::note Julia ติดตั้งบน compute node เท่านั้น
Julia ไม่มีบน login node ถ้าต้องการลองคำสั่งในหน้านี้ ให้ขอเครื่องคำนวณมาใช้ก่อน

```bash
srun --partition=short --cpus-per-task=2 --mem=4G --time=00:30:00 --pty bash   # ขอ compute node แบบพิมพ์คำสั่งเอง: คิว short, 2 CPU, RAM 4 GB, 30 นาที; --pty bash = เปิดเชลล์ให้พิมพ์
```

เมื่อใช้งานเสร็จให้พิมพ์ `exit` เพื่อคืนเครื่อง งานที่ส่งด้วย `sbatch` จะรันบน compute node อยู่แล้ว จึงไม่ต้องทำขั้นตอนนี้
:::

## ตรวจสอบเวอร์ชัน

```bash
julia --version                       # แสดงเวอร์ชันของ Julia (1.12)
julia -e 'println(sum(1:100))'        # -e คือรันคำสั่งหนึ่งคำสั่ง ผลคือ 5050
```

## วิธีใช้อย่างง่าย

**1. รันคำสั่งสั้น**

```bash
julia -e 'println(sqrt(2))'                          # พิมพ์รากที่สองของ 2
julia -e 'println(Threads.nthreads())'               # พิมพ์จำนวน thread ที่ Julia ใช้ได้ (ค่าเริ่มต้นคือ 1)
```

**2. ติดตั้งแพ็กเกจ** Julia เก็บแพ็กเกจไว้ในโฟลเดอร์ `~/.julia` ในโฮมของคุณโดยอัตโนมัติ

```bash
julia -e 'using Pkg; Pkg.add("JSON")'                 # ติดตั้งแพ็กเกจ JSON (ต้องต่ออินเทอร์เน็ตได้)
julia -e 'using JSON; println(JSON.json(Dict("a" => 1)))'   # เรียกใช้แพ็กเกจที่ติดตั้งแล้ว
```

**3. รันไฟล์สคริปต์** สร้างไฟล์ด้วย `nano scores.jl` แล้ววางข้อความนี้

```julia file=scores.jl
scores = [72, 88, 65, 91, 79]
println("n = ", length(scores))
println("mean = ", sum(scores) / length(scores))
println("max = ", maximum(scores))
```

| บรรทัด | ความหมาย |
|---|---|
| `scores = [...]` | สร้างอาร์เรย์ของคะแนน 5 ค่า เก็บในตัวแปร `scores` |
| `println("n = ", length(scores))` | พิมพ์จำนวนค่าแล้วขึ้นบรรทัดใหม่ |
| `println("mean = ", sum(scores) / length(scores))` | พิมพ์ค่าเฉลี่ย (ผลรวมหารด้วยจำนวน) |
| `println("max = ", maximum(scores))` | พิมพ์ค่าสูงสุด |

```bash
julia scores.jl   # รันไฟล์สคริปต์ Julia
```

## ส่งเป็นงาน Slurm

```bash
#!/bin/bash
#SBATCH --job-name=jljob        # ชื่องาน
#SBATCH --partition=cpu         # คิว cpu
#SBATCH --ntasks=1              # 1 task
#SBATCH --cpus-per-task=1       # 1 คอร์
#SBATCH --mem=2G                # RAM 2 GB
#SBATCH --time=00:10:00         # เวลาสูงสุด 10 นาที
#SBATCH --output=jljob_%j.out   # ไฟล์ผลลัพธ์ (%j คือ Job ID)

cd "$SLURM_SUBMIT_DIR"          # กลับไปโฟลเดอร์ที่สั่ง sbatch
julia scores.jl                 # รันสคริปต์ Julia
```

บันทึกเป็น `jl.sh` แล้วส่งด้วยคำสั่งเดียว

```bash
sbatch jl.sh   # ส่งงานเข้าคิว
```

:::tryit Lab: รันสคริปต์ Julia และส่งเป็นงาน

Julia ไม่ได้ติดตั้งในสภาพแวดล้อมทดสอบของคู่มือ จึงเป็นขั้นตอนที่ทำบนคลัสเตอร์

1. สร้างไฟล์ `scores.jl` ตามข้างต้น แล้วรัน

   ```bash
   julia scores.jl   # รันสคริปต์
   ```

2. สร้าง `jl.sh` ตามข้างต้น แล้วส่งงานและอ่านผล

   ```bash
   sbatch jl.sh         # ส่งงาน
   cat jljob_*.out      # แสดงผลลัพธ์ (* แทน Job ID)
   ```

ผลที่ควรเห็น (ทั้งสองขั้นตอนได้ผลเหมือนกัน)

```text
n = 5
mean = 79.0
max = 91
```

`79.0` มีทศนิยมเพราะการหาร `/` ใน Julia ให้ผลเป็นจำนวนทศนิยมเสมอ

:::

:::caution ข้อควรระวัง
- ห้ามรันงานคำนวณหนักบน login node ให้ส่งเป็นงาน Slurm
- แพ็กเกจและไฟล์คอมไพล์ล่วงหน้าใน `~/.julia` อยู่ในโฮมของคุณและนับรวมในโควตา 300 GB การรันครั้งแรกหลังติดตั้งแพ็กเกจจะช้ากว่าปกติเพราะ Julia กำลังคอมไพล์
:::

ดูซอฟต์แวร์ทั้งหมดที่ [ซอฟต์แวร์ที่ให้บริการ](/software/installed)
