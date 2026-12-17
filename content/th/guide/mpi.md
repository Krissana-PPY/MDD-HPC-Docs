---
title: MPI รันโปรแกรมหลายโปรเซส
description: MPI คืออะไร ทำงานอย่างไร และวิธีรันโปรแกรม MPI ด้วย OpenMPI บนระบบ
---

## MPI คืออะไร

MPI (Message Passing Interface) คือมาตรฐานสำหรับเขียนโปรแกรมที่แบ่งงานออกเป็นหลาย **โปรเซส** ทำงานพร้อมกัน โปรเซสแต่ละตัวมี **หน่วยความจำของตนเอง** และ **ส่งข้อความ** หากันเมื่อต้องการแลกเปลี่ยนข้อมูล ด้วยเหตุนี้โปรแกรม MPI จึงกระจายไปทำงานบนหลายเครื่องพร้อมกันได้ ซึ่งเหมาะกับงานคำนวณขนาดใหญ่ เช่น การจำลองทางฟิสิกส์และเคมี

::mpiflow

## เมื่อใดควรใช้ MPI

| ลักษณะงาน | วิธีที่เหมาะสม |
|---|---|
| โปรแกรมเดียวที่ใช้หลายเธรดในเครื่องเดียว (NumPy, OpenMP) | `--ntasks=1 --cpus-per-task=N` ไม่ต้องใช้ MPI |
| รันโปรแกรมเดิมซ้ำกับข้อมูลหลายชุดที่แยกจากกัน | [Job array](/slurm/arrays) |
| โปรแกรมที่เขียนด้วย MPI อยู่แล้ว (เช่น งานจำลองขนาดใหญ่) | ใช้ MPI ด้วย `--ntasks=N` ตามหน้านี้ |

โปรแกรมจะใช้ MPI ได้ก็ต่อเมื่อถูกเขียนหรือคอมไพล์ให้รองรับ MPI การขอ `--ntasks` มากขึ้นโดยโปรแกรมไม่รองรับ จะไม่ทำให้เร็วขึ้น

## รันงาน MPI บนระบบของเรา

ใช้ `--ntasks` ขอจำนวนโปรเซส (หนึ่งโปรเซส MPI ต่อหนึ่ง task)

```bash
#!/bin/bash
#SBATCH --job-name=mpi-demo                  # ชื่องาน
#SBATCH --partition=cpu                      # ใช้พาร์ติชัน cpu
#SBATCH --nodes=1                            # 1 เครื่อง
#SBATCH --ntasks=8                           # 8 task (โปรเซส) โปรเซส MPI หนึ่งตัวคือหนึ่ง task
#SBATCH --mem=8G                             # RAM 8 GB
#SBATCH --time=00:10:00                      # จำกัดเวลา 10 นาที
#SBATCH --output=%x_%j.out                   # ไฟล์ผลลัพธ์ ชื่องาน_JobID.out

module load mpi/openmpi-x86_64               # โหลดโมดูลซอฟต์แวร์ OpenMPI (ทำให้ใช้ mpirun ได้)
mpirun -np $SLURM_NTASKS ./my_mpi_program    # เริ่มโปรแกรม -np = จำนวนโปรเซส $SLURM_NTASKS = 8 task ที่ขอไว้ด้านบน
```

ระบบนี้ใช้ OpenMPI 4.1.1 ให้เรียกด้วย **`mpirun`** (ไม่ใช่ `srun --mpi=pmi2`) และโหลดโมดูลก่อนเสมอ ทั้งตอนคอมไพล์ (โมดูลนี้ให้ `mpicc`) และตอนรัน

:::tryit Lab 9: Hello จาก MPI หลายโปรเซส

```bash
mkdir -p ~/hpc-lab/mpi && cd ~/hpc-lab/mpi    # สร้างโฟลเดอร์ (-p: สร้างโฟลเดอร์แม่ให้ด้วย) แล้วเข้าไป
module load mpi/openmpi-x86_64                # โหลด OpenMPI (ทำให้ใช้ mpicc และ mpirun ได้)
cat > hello.c <<'EOF'                         # เขียนบรรทัดถัดไปจนถึงบรรทัด EOF ลงในไฟล์ hello.c
#include <mpi.h>
#include <stdio.h>
int main(int argc, char **argv) {
  MPI_Init(&argc, &argv);
  int r, n; MPI_Comm_rank(MPI_COMM_WORLD, &r); MPI_Comm_size(MPI_COMM_WORLD, &n);
  printf("โปรเซส %d จาก %d\n", r, n);
  MPI_Finalize(); return 0;
}
EOF
mpicc hello.c -o hello                      # คอมไพล์บน login node ได้ (เบา) mpicc คือตัวคอมไพล์ภาษา C สำหรับ MPI และ -o ตั้งชื่อโปรแกรมว่า hello
sbatch --wait --partition=short --ntasks=4 --time=00:02:00 --wrap='mpirun -np 4 ./hello'   # ส่งงาน 4 task ในคิว short นาน 2 นาที; --wrap = ใช้คำสั่งในเครื่องหมายคำพูดเป็นสคริปต์งาน; --wait = รอที่นี่จนงานเสร็จ
cat slurm-*.out   # แสดงผลลัพธ์ของงาน (* แทนเลข Job ID)
```

ความหมายของบรรทัดใน `hello.c` (โปรแกรมภาษา C สั้น)

| บรรทัด | ความหมาย |
|---|---|
| `#include <mpi.h>` / `#include <stdio.h>` | เรียกใช้ไลบรารี MPI และฟังก์ชันสำหรับพิมพ์ข้อความ |
| `int main(int argc, char **argv) {` | จุดเริ่มต้นของโปรแกรม |
| `MPI_Init(&argc, &argv);` | เริ่มระบบ MPI |
| `int r, n; MPI_Comm_rank(...); MPI_Comm_size(...);` | `r` = หมายเลขของโปรเซสนี้ `n` = จำนวนโปรเซสทั้งหมด |
| `printf("โปรเซส %d จาก %d\n", r, n);` | พิมพ์ "โปรเซส r จาก n" |
| `MPI_Finalize(); return 0;` | ปิดระบบ MPI และจบโปรแกรม |
| `}` | จุดสิ้นสุดของโปรแกรม |

ควรเห็นข้อความ 4 บรรทัด `โปรเซส 0..3 จาก 4` (ลำดับอาจสลับกัน)

:::
