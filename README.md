# OSmith

**OSmith** is a guided web app that mimics the **VirtualBox + Linux installer** flow on underpowered hardware.
The name comes from the blacksmith: you forge a Linux system piece by piece.
Students click through the same steps as a real install: create the VM, choose the hardware, the disk,
the ISO, the network, then install Linux, partition the disk, choose the software, create the user,
watch the simulated install, sign in and reach the desktop.

Every step has short educational notes. The app takes a screenshot of each finished step. At the
end it exports three files:

| File | Purpose |
| --- | --- |
| PDF report (`<vm>-installation-report.pdf` or `<vm>-rapport-installation.pdf`) | A screenshot of every finished step, with the settings of that step, a text summary and the two exported files |
| `VBoxManage` shell script (`<vm>-vbox.sh`) | Recreate the VM on a real host with VirtualBox |
| Ansible playbook (`<vm>-ansible.yml`) | Set the host name, the user and the packages on the installed VM |

The interface is available in **English** and **French**. Use the switch at the top right of the page.

No backend and no database: all data stays in the browser (`localStorage`) so you can close the tab and continue later.

## Features

- 22 wizard steps in the VirtualBox Manager window, then in the guest installer window.
- Guided arrow cards at each step. A "Restart lab" button resets everything.
- Realistic dialogs: Create Virtual Machine, Settings, ISO file picker, partition editor.
- Detailed disk step: VDI / VHD / VMDK, dynamically allocated or fixed size.
- Guided or manual partitioning. Manual mode starts with an empty disk and a recommended layout.
- Knowledge columns on the right of the disk, software and partition steps.
- Client-side export of the PDF report (with a preview), the VBoxManage script and the Ansible playbook.
- English / French interface, including the PDF report.
- Three ways to run it: local development server, standalone web server (no Docker), or Docker image.

## Run locally (development)

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

To make a production build and serve it locally with Vite:

```bash
npm run build
npm run preview
```

The build output is in `dist/`.

## Run as a standalone web app (no Docker)

The build output in `dist/` is a static web app. The project includes a small web server with no
dependency other than Node.js. It serves the app on all network interfaces, so other computers on
the same network can open it.

```bash
npm install
npm run build
npm start
```

The server prints the addresses to use, for example:

```
OSmith - standalone web server
Folder : /path/to/OSmith/dist
Listen : all network interfaces, port 8080
Local  : http://localhost:8080/
Network: http://192.168.1.20:8080/
Press Ctrl+C to stop.
```

Open the **Network** address from another computer on the same network. If the page does not open,
allow the port in the firewall of the host (for example `sudo ufw allow 8080/tcp` on Ubuntu).

Options:

```bash
npm start -- --port 9000          # other port (default 8080)
npm start -- --host 127.0.0.1     # local computer only (default 0.0.0.0 = all interfaces)
npm start -- --port 9000 dist     # serve another folder (default dist)
PORT=9000 HOST=0.0.0.0 npm start  # same options as environment variables
```

The server sends gzip compression, long cache headers for `/assets/`, and falls back to
`index.html` for any path, so the app also works behind a reverse proxy on a subpath.

**Without Node.js on the server:** copy the `dist/` folder to any static web server (nginx, Apache,
IIS, Caddy, a shared host) and point the site root to it. No configuration is needed; the app uses
only client-side code.

## Run with Docker

Build the image and start a container:

```bash
docker build -t osmith .
docker run --rm -p 8080:80 osmith
```

Open <http://localhost:8080>. Other computers on the network use `http://<host-ip>:8080/`.

The image is a multi-stage build: Node builds the app, then nginx serves the static files from
`dist/` (configuration in `docker/nginx.conf`). The container is stateless and answers on port 80
inside the container, so it also works behind any reverse proxy.

## Run with Docker Compose

The project includes a `docker-compose.yml` file. It builds the same image and publishes port 80
of the container on port 8080 of the host:

```bash
docker compose up -d --build
```

Open <http://localhost:8080>. Other computers on the network use `http://<host-ip>:8080/`.

Useful commands:

```bash
docker compose logs -f     # show the logs
docker compose down        # stop and remove the container
docker compose up -d --build   # rebuild after a code change
```

To use another host port, change the left side of the port line in `docker-compose.yml`, for
example `"9000:80"`.

## Exports: what goes in them

### PDF report

In the final export window, open the **PDF report** tab. The PDF shows a preview, and **Download**
saves it. The report follows the language of the interface and contains:

1. **Steps in screenshots** - one page for each finished step, in the order of the lab. Each page
   has the step title, the main settings of that step and the screenshot of the screen at the end
   of the step. The guide card, the language switch and the restart button are not in the pictures.
   The two partition branches share one place, so a lab shows the guided steps or the manual steps,
   not both.
2. **Configuration summary** - the text version of every choice: virtual machine, hardware, disk,
   display, ISO, network, boot order, language, keyboard, region, software, updates, partitions,
   user account, and how to repeat the setup on a real computer. The password is not written in
   the report.
3. **Appendix A and B** - the full VBoxManage script and Ansible playbook.

Notes:

- Screenshots are taken automatically about half a second after the screen stops changing. A step
  that is left in less than that can be missing from the report.
- Screenshots are kept in memory during the visit. They are not written to `localStorage`. A page
  reload goes back to an empty screenshot list until the steps are visited again.
- The install step is captured when the progress bar reaches 100 %.

### VBoxManage script

Run it on the **host** machine (the computer with VirtualBox):

```bash
chmod +x ubuntu-lab-vbox.sh
./ubuntu-lab-vbox.sh
```

The script checks that `VBoxManage` and the ISO file exist, creates the VM, sets the hardware, the
network mode, the boot order, creates the virtual disk (format and variant), attaches the disk and
the ISO, and starts the VM. Partitioning, packages and the user are chosen inside the Linux
installer, so the plan is written as comments at step 7 of the script. Script comments are in
English.

### Ansible playbook

Run it from the host against the installed VM over SSH:

```bash
ansible-playbook -i "<vm-ip>," -u <admin-user> --ask-become-pass ubuntu-lab-ansible.yml
```

It sets the host name, creates the user with administrator rights and installs the desktop
environment and the selected packages. The password is asked when the playbook runs and is never
stored in the file.

With NAT networking, add a port-forward rule so the host can reach SSH in the VM, for example:

```bash
VBoxManage modifyvm "ubuntu-lab" --natpf1 "ssh,tcp,,2222,,22"
```

## Configuration and data

The app stores one entry in `localStorage` under the key `osmith`:

```json
{
  "vm": { "name": "ubuntu-lab", "ostype": "Ubuntu_64", "ramMB": 4096, "cpus": 2, "vramMB": 32, "diskSizeMB": 32768, "diskFormat": "VDI", "diskVariant": "dynamic", "isoPath": "", "nicMode": "nat" },
  "partitioning": { "mode": "guided", "scheme": "GPT", "partitions": [] },
  "packages": { "desktop": "gnome", "groups": ["standard", "development"], "extra": ["vim", "git"] },
  "user": { "username": "student", "hostname": "ubuntu-lab", "password": "linux123" }
}
```

Plus the installer choices (language, keyboard, time zone, full name, update options), the current
step, and the interface language (`en` or `fr`). All data is local. "Restart lab" clears the form,
the screenshots and starts again from the first step.

## Project structure

```
├── Dockerfile                 Multi-stage web image (Node build + nginx)
├── docker-compose.yml         Docker Compose service for the same image
├── docker/nginx.conf          nginx configuration for the Docker image
├── serve.mjs                  Standalone static web server (Node.js only, no dependencies)
├── index.html
├── src/
│   ├── App.tsx                Screen router, language switch, restart button
│   ├── i18n.ts                useT() / tr() helpers for English and French text
│   ├── store.ts               Zustand store with localStorage persistence
│   ├── types.ts               Form state and step ids
│   ├── stepsMeta.ts           Step order, branches, guide numbering
│   ├── validation.ts          Error messages for each step
│   ├── steps/                 One component per wizard step
│   ├── vbox/                  VirtualBox Manager, VM window, dialogs, guide arrows
│   ├── installer/             Disk knowledge UI and partition dialog
│   ├── report/                Screenshot capture of finished steps
│   ├── data/                  OS, desktop, software, file system, network catalogs
│   └── export/                PDF report, VBoxManage, Ansible and install log generators
└── screenshots/               Screenshots and sample reports taken during development
```

## Tech stack

React 18, TypeScript, Vite 6, Tailwind CSS 4, Zustand 5, jsPDF for the PDF report, html-to-image
for the step screenshots, a small Node.js static server for the standalone deployment, and nginx
for the Docker image.

## Notes and limits

- This is a simulator. It does not touch the host system and does not start a real virtual machine.
- The VBoxManage script and the Ansible playbook are templates for a real VirtualBox host. Check the
  ISO path and the network adapter names before you run them.
- The VBoxManage script and the Ansible playbook comments are in English. The PDF report follows the
  interface language.
- The boot menu text and installer log follow the real system style; the simulator shows them in the
  interface language where it makes sense.
