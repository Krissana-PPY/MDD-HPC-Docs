---
title: Contact the administrators
description: Requesting an account, software or more space, and what to include when reporting a problem
---

| You want | Channel |
|---|---|
| To request the HPC Server service | [Service request form](%REQUEST_ACCOUNT%) |
| To request extra software / a larger quota | [Request form for extras](%REQUEST_MORE%) |
| To contact the administrator | Email [kridph@kku.ac.th](mailto:kridph@kku.ac.th) |
| To report a problem | Post it in the **HPC KKU** group, and include the information below |

If you are unable to submit the request yourself, your academic advisor may submit it on your behalf.

## Information that helps us fix the problem quickly

1. Your username and the **Job ID** of the job that has the problem
2. The job script (`.sh`) you used
3. The full error message from the `.err` / `.out` file (copy and paste the text; a screenshot is not needed)
4. The output of `sacct -j JOBID --format=JobID,State,ExitCode,Elapsed,MaxRSS,ReqMem`
5. What you have already tried

Never send your password to anyone in a message. The administrators will never ask you for your password.
