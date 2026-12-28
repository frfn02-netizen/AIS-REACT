# Deploy ke VPS

Setiap `git push` ke branch `main` otomatis membangun ulang website di VPS
(lewat GitHub Actions), lalu Nginx langsung menyajikan versi barunya.

```
git push → GitHub Actions → SSH ke VPS → deploy.sh
          (git pull → npm ci → npm run build → salin dist/ ke /var/www/ais)
```

| File | Fungsi |
|---|---|
| `deploy/setup-vps.sh` | Setup VPS sekali saja: swap, Node 22, Nginx, firewall, user `deploy`, key, build pertama |
| `deploy/nginx-ais.conf` | Konfigurasi Nginx (dipasang oleh setup-vps.sh) |
| `deploy/caddy-ais.caddy` | Konfigurasi Caddy, dipakai kalau server sudah menjalankan Caddy di port 80/443 |
| `deploy.sh` | Build dan publish; dijalankan GitHub Actions di setiap push |
| `.github/workflows/deploy.yml` | Workflow GitHub Actions |

VPS 1 GB RAM cukup. Saat website diakses yang bekerja hanya Nginx (sekitar
10 MB RAM). Yang berat hanya saat build, dan itu ditangani swap 1 GB.

## Setup pertama (sekali saja)

Butuh VPS Ubuntu 22.04+ atau Debian 12+ dan akses root.

1. **Push repo ini ke GitHub** (private), termasuk file-file di atas.

2. **Kirim skrip setup ke VPS** (dari laptop, di folder repo ini), lalu
   jalankan di VPS. Kalau SSH-mu bukan port 22, tambahkan `-P PORT` untuk
   `scp` (huruf besar) dan `-p PORT` untuk `ssh` (huruf kecil):
   ```sh
   scp -P PORT deploy/setup-vps.sh root@IP_VPS:
   ssh -p PORT root@IP_VPS
   REPO=git@github.com:USERNAME/REPO.git bash setup-vps.sh
   ```
   **Dengan domain** (domain gratis seperti `nama.duckdns.org` juga bisa)
   yang sudah diarahkan ke IP VPS, tambahkan `SERVER_NAME=`. Nginx hanya
   melayani nama itu, dan HTTPS dipasang otomatis dengan certbot:
   `SERVER_NAME=ais.nama.duckdns.org REPO=... bash setup-vps.sh`

   **Kalau Caddy sudah jalan di port 80/443** (misalnya untuk website
   lain), skrip mendeteksinya sendiri. Situs ini ditambahkan ke
   `/etc/caddy/Caddyfile` (backup di `Caddyfile.bak-ais`), Nginx tidak
   dipasang, dan Caddy yang mengurus HTTPS. `SERVER_NAME` wajib diisi.

   **VPS NAT tanpa domain** (IP publik dipakai bersama): port 80 lewat IP
   biasanya tidak bisa. Teruskan satu port di panel provider, lalu pakai
   `HTTP_PORT=` dengan port internal itu, misalnya
   `HTTP_PORT=8080 REPO=... bash setup-vps.sh`.

3. **Tambahkan deploy key saat diminta.** Skrip akan menampilkan public key.
   Di GitHub: repo → Settings → Deploy keys → Add deploy key. Beri judul
   `VPS`, **jangan** centang "Allow write access". Lalu tekan Enter di VPS.

4. **Tunggu build pertama** (sekitar satu menit). Setelah itu website sudah
   bisa dibuka di `http://IP_VPS`.

5. **Isi dua secret GitHub Actions.** Di akhir, skrip menampilkan `VPS_HOST`
   dan sebuah private key. Di GitHub: repo → Settings → Secrets and
   variables → Actions → New repository secret:
   - `VPS_HOST`: IP yang ditampilkan
   - `VPS_PORT`: port SSH yang kamu pakai dari laptop (22 kalau standar)
   - `VPS_SSH_KEY`: seluruh private key, termasuk baris `BEGIN` dan `END`

   Private key itu tidak disimpan di VPS. Kalau terlewat, hapus baris
   `github-actions-ais` di `/home/deploy/.ssh/authorized_keys` lalu jalankan
   skrip lagi untuk membuat key baru.

6. **Uji:** buka tab Actions di GitHub → Deploy → Run workflow. Kalau hijau,
   setiap push ke `main` berikutnya otomatis terdeploy.

## Setelah setup

- **Update website:** commit, lalu `git push`. Sekitar satu menit kemudian
  versi baru sudah tayang. Progresnya bisa dilihat di tab Actions.
- **Deploy manual dari VPS:** `sudo -u deploy bash ~deploy/ais-dup-react/deploy.sh`
- **Jangan edit file langsung di VPS.** `deploy.sh` menyamakan isi VPS
  dengan GitHub, jadi perubahan lokal di sana akan tertimpa.

## Masih perlu dikerjakan manual

- **Domain menyusul** (setup awal tanpa domain): arahkan DNS domain ke IP
  VPS, lalu jalankan ulang skrip dengan `SERVER_NAME=`.
- **Kunci SSH server.** Lakukan *setelah* kamu memastikan bisa login dengan
  SSH key. Di `/etc/ssh/sshd_config`, set `PasswordAuthentication no` dan
  `PermitRootLogin prohibit-password`, lalu `systemctl reload ssh`.

## Kalau ada masalah

- **Actions gagal di langkah SSH:** cek `VPS_HOST` dan `VPS_SSH_KEY`, dan
  pastikan port 22 terbuka (`ufw status`).
- **Build kehabisan memori:** cek swap dengan `free -h`. Swap harus ada.
- **Website tidak berubah setelah deploy:** `index.html` tidak di-cache, jadi
  cukup reload biasa. Cek log run terakhir di tab Actions.
