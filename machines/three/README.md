---
title: Three
tags:
  - Linux
  - Very Easy
  - Starting Point
date: 2026-11-23
techniques: Vhosts · S3 bucket misconfig · PHP webshell
---

# Three — Hack The Box (Starting Point · Tier 2)

**OS:** Linux · **Difficulty:** Very Easy

## Summary
Three is a Linux host running a static band website ("The Toppers") backed by a self-hosted, S3-compatible storage service on the subdomain `s3.thetoppers.htb`. The bucket that serves the website allows **anonymous read and write**, so a PHP file uploaded to it is executed by the web server — giving code execution as `www-data`. The weakness is a permissions misconfiguration, not a bug in the code.

## Concepts & tools

| Phase | Tools / techniques |
|---|---|
| Reconnaissance | `nmap` (`-Pn`, full port sweep, then `-sCV` on open ports) |
| Enumeration | browser, virtual host mapping via `/etc/hosts` |
| Cloud enumeration | `aws` CLI against a local S3 endpoint (`--endpoint-url`), `s3 ls` |
| Exploitation | anonymous write to an S3 bucket, `s3 cp`, PHP file served by the web root |
| Post-exploitation | command execution as `www-data` |

## 1. Enumeration

### 1.1 Port scan

First, connect to the **Starting Point** VPN. HTB uses a different VPN pack for Machines and for Starting Point; with the wrong one the target simply doesn't answer.

```bash
# Full TCP port sweep
nmap -Pn -p- --min-rate=1000 10.129.x.x

# Service/version detection + default scripts on the open ports only
nmap -Pn -sCV -p 22,80 10.129.x.x
```

- `-Pn` skips host discovery: HTB blocks ICMP, so without it `nmap` can think the host is down.
- The full sweep finds only **22/tcp (SSH)** and **80/tcp (HTTP)**. With no credentials for SSH, the web server is the way in.

### 1.2 Web and virtual hosts

The site on port 80 is a static page for the band "The Toppers". Its content mentions the domain **`thetoppers.htb`**, which tells me the server uses name-based virtual hosts. Map the domain and its `s3` subdomain in `/etc/hosts` so the server knows which site I'm asking for:

```bash
echo "10.129.x.x  thetoppers.htb s3.thetoppers.htb" | sudo tee -a /etc/hosts
```

`s3.thetoppers.htb` answers as a **self-hosted S3 service** (a LocalStack-style emulator of AWS S3), not real AWS.

## 2. Foothold / Exploitation

### 2.1 Talk to the bucket with the AWS CLI

The AWS CLI works against any S3-compatible service if you point it at the right endpoint with `--endpoint-url`. It refuses to run without credentials, but this server doesn't validate them, so any dummy values are accepted:

```bash
aws configure          # any dummy access key / secret key
aws --endpoint-url=http://s3.thetoppers.htb s3 ls
aws --endpoint-url=http://s3.thetoppers.htb s3 ls s3://thetoppers.htb
```

There is one bucket, **`thetoppers.htb`**, and its files are the website itself. That's the key finding: **the bucket is the web root**. Because the storage allows anonymous access, I can list and download its contents, and — the real problem — also upload to it.

> On Arch Linux the package is `aws-cli` (with a hyphen), not `awscli`.

### 2.2 Why this leads to code execution

Two misconfigurations line up:

1. The bucket is **writable anonymously**, so I can add files to it.
2. The bucket **is** the Apache web root, and nothing restricts which file types are served, so a `.php` file placed there is interpreted by PHP instead of handed back as plain text.

Put together, this means any PHP file I upload runs on the server when I request it over HTTP — a classic "writable web root serving a dynamic language" problem. I upload a small PHP file with the AWS CLI:

```bash
aws --endpoint-url=http://s3.thetoppers.htb s3 cp <mi-archivo>.php s3://thetoppers.htb/
```

### 2.3 Code execution as www-data

Requesting that file over the website (`http://thetoppers.htb/<mi-archivo>.php`) executes it, running commands as the **`www-data`** user — the account the web server runs under. From there the user flag is readable directly, since it is owned by `www-data`:

```bash
# via the uploaded PHP file
id          # uid=33(www-data) ...
cat /var/www/*/flag.txt
```

## 3. Privilege Escalation

Not applicable for the objective. The flag for this box is readable by **`www-data`**, so no escalation to `root` is required. (A real engagement would continue from here — enumerate the host, look for stored credentials or sudo rights — but it is out of scope for the Starting Point flag.)

## Flag

`flag.txt` on the target, readable as `www-data`. Value omitted, per Hack The Box's publishing rules.

## Lessons learned
- A storage bucket with **anonymous write** that also serves a website is effectively remote code execution — the attacker controls the files the web server runs. The flaw is in the permissions, not in any line of application code.
- `--endpoint-url` makes the normal AWS CLI talk to a self-hosted / emulated S3 (LocalStack), and fake credentials are enough when the service doesn't verify them.
- Virtual hosts and subdomains (`s3.thetoppers.htb`) only resolve once they're in `/etc/hosts`; mapping them is a required enumeration step, not a detail.
- Pick the VPN by machine type: Starting Point and Machines use different packs, and the wrong one looks like a dead host.
- `-Pn` again: HTB blocks ICMP, so host discovery has to be skipped or `nmap` reports the target down.
- Package naming bites — on Arch it's `aws-cli`, not `awscli`.

<!--
Capturas pendientes (Tecén tiene 8: imagenes/01 … 08). Colócalas en images/ y
enlázalas donde corresponda, por ejemplo:
![Escaneo nmap](images/01-nmap.png)
![Bucket S3 listado](images/03-s3-ls.png)
![Ejecución de comandos como www-data](images/07-rce.png)
-->
