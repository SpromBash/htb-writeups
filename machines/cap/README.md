---
title: Cap
tags:
  - Linux
  - Easy
  - Retired
date: 2026-12-18
techniques: IDOR · Clear-text FTP in pcap · Password reuse (FTP → SSH) · cap_setuid on Python (GTFOBins)
video: video.mp4
poster: poster.jpg
---

# Cap — Hack The Box (Retired, Easy)

## Summary
Cap is an easy Linux machine (Ubuntu 20.04) running a web security dashboard. An IDOR in the "Security Snapshot" feature lets you download another user's network capture, which contains FTP credentials in plain text. The same password works for SSH, and a Python binary with the `cap_setuid` capability gives root.

## Concepts & tools
- IDOR (Insecure Direct Object Reference)
- Traffic analysis with Wireshark (clear-text FTP)
- Password reuse (FTP → SSH)
- Linux capabilities (`getcap`, `cap_setuid`)
- GTFOBins
- Tools: FTP client, browser, Wireshark, SSH, Python 3

## 1. Enumeration

I started with an nmap scan to find open ports and identify the services. `-sC` runs the default scripts, `-sV` detects versions and `-sT` does a full TCP connect scan:

```bash
nmap -sCV -sT <TARGET_IP>
```

Open ports:

```
21/tcp  ftp
22/tcp  ssh
80/tcp  http
```

Three ways in: FTP for files, SSH for a shell if I find credentials, and a web app.

The FTP service is **vsFTPd 3.0.3**. The first thing I tried was anonymous login, because a misconfigured FTP server sometimes allows it:

```bash
ftp <TARGET_IP>
# user: anonymous → login failed
```

Anonymous access was disabled, so I moved to the web server on port 80.

The site is a dashboard with four sections: **Dashboard**, **Security Snapshot**, **IP Config** and **Network Status**. I was already logged in as the user `nathan`, which is useful information: it is a real username on the system.

## 2. Foothold / Exploitation

**IDOR in Security Snapshot**

Clicking *Security Snapshot* redirected me to:

```
http://<TARGET_IP>/data/4
```

The number at the end looks like an ID for a capture. If the server does not check who owns each capture, changing the number should show other users' data. I changed it to `0`:

```
http://<TARGET_IP>/data/0
```

![IDOR: /data/0 shows another capture with a Download button](images/01-idor-data-0.png)

This let me download `0.pcap`, a network capture that does not belong to my session. This is an IDOR: the app trusts the ID in the URL without checking permissions.

**Reading the capture**

I opened the file in Wireshark and filtered by FTP, because FTP sends credentials without encryption:

```bash
wireshark -r 0.pcap
# display filter: ftp
```

The `USER` and `PASS` commands showed the user `nathan` and the password in clear text (`<REDACTED>`).

![Wireshark with the ftp filter (password hidden)](images/02-wireshark-ftp.png)

> Note: `-r` means *read* a file. I first typed `-w` (write), which would have overwritten the capture. Always double-check this flag.

**FTP access and user flag**

```bash
ftp <TARGET_IP>
# user: nathan / password: <REDACTED>
get user.txt
```

![FTP login as nathan](images/03-ftp-login-nathan.png)

![Listing and downloading user.txt over FTP](images/04-ftp-get-user-txt.png)

The login worked and I downloaded `user.txt`. Commands like `whoami` don't work here: an FTP client is a file transfer session, not a shell.

**SSH with the same password**

Since people often reuse passwords, I tried the same credentials on SSH:

```bash
ssh nathan@<TARGET_IP>
```

![SSH session as nathan](images/05-ssh-nathan.png)

It worked, giving me a real shell as `nathan` on the host `cap` (Ubuntu 20.04).

## 3. Privilege Escalation

First I checked if `nathan` could run anything with sudo:

```bash
sudo -l
```

Nothing useful. Next I looked for binaries with Linux capabilities. Capabilities split root's powers into small pieces, and some of them are as dangerous as SUID:

```bash
getcap -r / 2>/dev/null
```

Relevant result:

```
/usr/bin/python3.8 = cap_setuid,cap_net_bind_service+eip
```

![getcap and sudo -l output](images/06-getcap-sudo.png)

`cap_setuid` allows the process to change its user ID, including to `0` (root). If Python can do that, I can write a tiny script that becomes root and opens a shell. GTFOBins (section *Capabilities*) has the exact one-liner:

```bash
python3 -c 'import os; os.setuid(0); os.execl("/bin/sh", "sh")'
```

I had to use `python3` instead of `python` for it to work.

![Root shell with python3](images/07-root-python3.png)

After running it I had a root shell and read `/root/root.txt`.

## Flags
`user.txt` (home of `nathan`) and `/root/root.txt`. Not included here, per Hack The Box's guidelines.

## Lessons learned
- IDOR: if a URL contains an ID, try changing it. The server must check who owns each object.
- FTP sends everything in clear text; a capture of FTP traffic can leak credentials.
- Password reuse turned an FTP login into full SSH access.
- Capabilities are an easy-to-miss privesc path: always run `getcap -r / 2>/dev/null` after `sudo -l`.
- Personal mistake: `wireshark -w` writes, `-r` reads. I almost overwrote the evidence.
