# AGENTS.md — OSmith (Linux Install Simulator)

## Project Summary
A web-based (or Tauri/Electron) guided wizard that **mimics the VirtualBox + Linux installer
flow** on underpowered hardware. Students click through the same steps they'd see in a real
install (create VM → hardware → ISO → partition → packages → progress → login → desktop),
with **educational callouts** at each step. At the end, the app can **export** a
`VBoxManage` shell script and an Ansible playbook so the same configuration can be
reproduced on a real VM.

## Tech Stack
- Frontend: React 18 + TypeScript (or Svelte — decide early)
- Build: Vite
- Desktop shell (optional): Tauri 2 (lighter than Electron for lab machines)
- State: Zustand or React Context (form data is a single flat object)
- Styling: Tailwind CSS
- Export: client-side string templating (no backend needed)
- No database. All data lives in browser state + optional localStorage for resume.

## Core Data Model (the "form state")
```json
{
	"vm": {
		"name": "string",
		"ostype": "Ubuntu_64 | Debian_64 | Fedora_64 | ...", 
		"ramMB": 2048,
		"cpus": 2,
		"vramMB": 32,
		"diskSizeMB": 20480,
		"isoPath": "/path/to/iso",
		"nicMode": "nat | bridged | hostonly"
	},
	"partitioning": {
		"mode": "guided | manual",
		"scheme": "MBR | GPT",
		"partitions": [
			{ "mount": "/",    "sizeGB": 10, "fstype": "ext4" },
			{ "mount": "/home","sizeGB": 20, "fstype": "ext4" },
			{ "mount": "swap", "sizeGB": 2,  "fstype": "swap" }
		]
	},
	"packages": {
		"desktop": "gnome | kde | xfce | minimal | server",
		"groups": ["standard", "development", "server", "multimedia"],
		"extra": ["vim", "git", "docker"]
	},
	"user": {
		"username": "string",
		"hostname": "string",
		"password": "string"
	}
}   
