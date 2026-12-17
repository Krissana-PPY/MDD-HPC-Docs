---
title: ใช้ซอฟต์แวร์ด้วย module
description: module avail / load / list / purge และเลือกเวอร์ชัน
---

บางโปรแกรม (เช่น MPI) ติดตั้งไว้ให้ทุกคน แต่ไม่ได้เปิดใช้อัตโนมัติ คุณ **โหลด** เมื่อต้องการด้วยคำสั่ง `module`

:::note ไม่พบโมดูลของโปรแกรมที่ต้องการ?
ระบบมีโมดูลให้เพียงไม่กี่รายการ (เช่น OpenMPI) หากไม่พบโปรแกรมที่ต้องการ ให้ติดตั้งเองใน home ด้วย [conda](/guide/conda) หรือรันผ่าน [Apptainer](/guide/apptainer) แล้ว [สร้าง module ของตัวเอง](#สร้าง-module-ของตัวเอง) เพื่อเรียกใช้ได้สะดวก
:::

| คำสั่ง | ทำอะไร |
|---|---|
| `module avail` | แสดงโมดูลที่มี |
| `module load ชื่อ` | โหลดโมดูล (เพิ่ม path ของโปรแกรมเข้า environment) |
| `module list` | แสดงที่โหลดอยู่ |
| `module unload ชื่อ` | เอาออก |
| `module purge` | เอาออกทั้งหมด (เริ่มสะอาด) |

:::tryit Lab 10: สำรวจโมดูล

```bash
module avail  # แสดงโมดูลที่มีให้โหลด
module load mpi/openmpi-x86_64  # โหลดโมดูล OpenMPI
module list  # แสดงโมดูลที่โหลดอยู่ตอนนี้
which mpirun            # path เปลี่ยนไปหลังโหลด (which = บอกตำแหน่งของคำสั่ง)
module purge  # เอาโมดูลทั้งหมดออก
```

:::

## ต้องโหลดในสคริปต์งานด้วย

สภาพแวดล้อมของงานเริ่มใหม่ ต้องโหลดใน job script เสมอ (ที่โหลดบน login node ไม่ติดไปกับงาน)

```bash
#!/bin/bash
#SBATCH --partition=cpu  # ส่งไปคิว (partition) cpu
#SBATCH --ntasks=4  # ขอ 4 task (โพรเซส MPI)
#SBATCH --time=00:10:00  # เวลาสูงสุด 10 นาที

module purge  # เอาโมดูลทั้งหมดออก
module load mpi/openmpi-x86_64  # โหลดโมดูล OpenMPI
mpirun -np $SLURM_NTASKS ./my_mpi_program  # รันโปรแกรม MPI; -np = จำนวนโพรเซส (ใช้ค่าจำนวน task ที่ขอไว้)
```

## สร้าง module ของตัวเอง

`module` เป็นเพียง "สวิตช์" ที่ตั้งค่าสภาพแวดล้อมให้ เช่น เพิ่มโฟลเดอร์ของโปรแกรมเข้า `PATH` ไม่ได้ติดตั้งโปรแกรมให้ ผู้ดูแลจึงไม่จำเป็นต้องทำ module ให้ทุกโปรแกรม ถ้าคุณมีโปรแกรมอยู่ใน home ของตนเองแล้ว (ติดตั้งด้วย conda คอมไพล์เอง หรือดาวน์โหลดโปรแกรมสำเร็จรูปมา) คุณเขียน module สำหรับใช้เองได้ สิ่งที่ต้องมีก่อนคือโปรแกรมนั้นต้องอยู่ในโฟลเดอร์ที่คุณอ่านและรันได้

ตัวอย่างต่อไปนี้ใช้โปรแกรมชื่อ `mytool` เวอร์ชัน 1.0 ที่ติดตั้งไว้ที่ `~/apps/mytool/1.0`

**ขั้นตอนที่ 1: สร้างโฟลเดอร์เก็บ modulefile** (ชื่อโฟลเดอร์ = ชื่อโมดูล)

```bash
mkdir -p ~/modulefiles/mytool   # สร้างโฟลเดอร์ ~/modulefiles/mytool (-p สร้างโฟลเดอร์แม่ให้ด้วย)
nano ~/modulefiles/mytool/1.0   # สร้างไฟล์ชื่อ 1.0 (ชื่อไฟล์ = เวอร์ชัน) แล้วเปิดแก้ไขด้วย nano
```

**ขั้นตอนที่ 2: เขียนเนื้อไฟล์** (ไฟล์นี้เรียกว่า modulefile เขียนด้วยภาษา Tcl)

```tcl
#%Module1.0
module-whatis "mytool 1.0 ที่ติดตั้งเอง"
set root $env(HOME)/apps/mytool/1.0
prepend-path PATH $root/bin
prepend-path LD_LIBRARY_PATH $root/lib
```

| บรรทัด | ความหมาย |
|---|---|
| `#%Module1.0` | บรรทัดแรกสุดของ modulefile บอกว่าเป็นไฟล์ module ต้องเขียนให้ตรงทุกตัวอักษร |
| `module-whatis "..."` | คำอธิบายสั้นของโมดูล แสดงเมื่อสั่ง `module whatis mytool/1.0` |
| `set root $env(HOME)/apps/mytool/1.0` | กำหนดตัวแปร `root` ให้เป็นตำแหน่งติดตั้งของโปรแกรม (`$env(HOME)` คือโฟลเดอร์ home ของคุณ) |
| `prepend-path PATH $root/bin` | เพิ่มโฟลเดอร์ `bin` ไว้ต้นรายการ `PATH` เพื่อให้พิมพ์ชื่อคำสั่งได้โดยไม่ต้องระบุที่อยู่ |
| `prepend-path LD_LIBRARY_PATH $root/lib` | ให้โปรแกรมหาไลบรารีของตัวเองเจอ (ใส่เฉพาะเมื่อโปรแกรมมีโฟลเดอร์ `lib`) |

**ขั้นตอนที่ 3: บอก module ให้รู้จักโฟลเดอร์ของคุณ แล้วใช้งาน**

```bash
module use ~/modulefiles   # เพิ่มโฟลเดอร์ ~/modulefiles เข้าที่ที่ module ค้นหา
module avail               # ต้องเห็น mytool/1.0 อยู่ในรายการ
module load mytool/1.0     # โหลดโมดูล ตั้ง PATH ให้ตามที่เขียนไว้
which mytool               # แสดงตำแหน่งคำสั่ง ควรอยู่ใน ~/apps/mytool/1.0/bin
```

**ใช้ในสคริปต์งาน:** ต้องสั่ง `module use` ในสคริปต์ด้วย เพราะสภาพแวดล้อมของงานเริ่มใหม่

```bash
#!/bin/bash
#SBATCH --partition=cpu  # ส่งไปคิว cpu
#SBATCH --time=00:10:00  # เวลาสูงสุด 10 นาที

module use $HOME/modulefiles  # ให้ module รู้จักโฟลเดอร์ของคุณ
module load mytool/1.0        # โหลดโปรแกรมของคุณ
mytool --version              # ใช้งานโปรแกรม
```

:::tryit Lab: สร้างโปรแกรมและ module ของตัวเอง

ทดลองด้วยโปรแกรมจำลองชื่อ `hello` (สคริปต์สั้น) เพื่อดูว่า module ทำงานอย่างไร

```bash
mkdir -p ~/apps/hello/1.0/bin ~/modulefiles/hello   # สร้างโฟลเดอร์ของโปรแกรมและของ modulefile
cat > ~/apps/hello/1.0/bin/hello <<'EOF'            # เขียนบรรทัดถัดไปจนถึง EOF ลงในไฟล์โปรแกรม hello
#!/bin/bash
echo "สวัสดีจากโปรแกรม hello ที่ติดตั้งเอง"
EOF
chmod +x ~/apps/hello/1.0/bin/hello                 # ทำให้ไฟล์ hello รันได้
cat > ~/modulefiles/hello/1.0 <<'EOF'               # เขียนบรรทัดถัดไปจนถึง EOF ลงในไฟล์ modulefile
#%Module1.0
module-whatis "โปรแกรม hello สำหรับทดลอง"
prepend-path PATH $env(HOME)/apps/hello/1.0/bin
EOF
module use ~/modulefiles                            # ให้ module รู้จักโฟลเดอร์ modulefile ของคุณ
module load hello/1.0                               # โหลดโมดูล
hello                                               # รันโปรแกรม (พิมพ์ชื่อได้เลยเพราะอยู่ใน PATH แล้ว)
module unload hello/1.0                             # เอาโมดูลออก
```

ผลที่ควรเห็น: คำสั่ง `hello` พิมพ์ "สวัสดีจากโปรแกรม hello ที่ติดตั้งเอง" และหลัง `module unload` พิมพ์ `hello` อีกครั้งจะขึ้นว่าไม่พบคำสั่ง ทดลองเสร็จแล้วลบด้วย `rm -r ~/apps/hello ~/modulefiles/hello`

:::

## ไม่มีโมดูลที่ต้องการ?

1. ติดตั้งเองใน home ด้วย [conda](/guide/conda) โดยไม่ต้องรอผู้ดูแล
2. ใช้ [Apptainer container](/guide/apptainer) ที่มีโปรแกรมมาพร้อม
3. ทำ module ของตัวเองตามหัวข้อด้านบน
4. หากเป็นโปรแกรมที่คนจำนวนมากต้องใช้ ขอผู้ดูแลติดตั้ง ผ่านฟอร์ม "ขอโปรแกรมเพิ่มเติม" ที่หน้าแรก
