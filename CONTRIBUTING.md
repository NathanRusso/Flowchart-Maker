# Flowchart Maker Developer Guide

Below is information to run Flowchart Maker locally.
You can also see the proposed changes that should be added sometime in the future.

If you want to connect to the database, you will need to receive environment credentials from an active CSH RTP, and you will need to connect to CSHnet.

Table of Contents:
* [Possible Improvements](#possible-improvements)
* [Application Setup](#application-setup)
* [Application Execution](#application-execution)
* [Adding New Year Flowcharts](#adding-new-year-flowchart)

## Possible Improvements

### New Features

- [ ] Automatic template creation through RIT website parsing
- [X] Save and load flowcharts automatically through local storage
- [X] Have the ability to export a flowchart into a PDF
- [X] Add the ability to create and delete course blocks
- [X] Add a dark/light mode toggle to the top right of the screen
- [ ] Add optional patterns corresponding to colors for people with color blindness

### Things to Improve

- [ ] A better deletion mechanism that works on all devices 
- [ ] A better disclaimer and credits at the bottom of the pages
- [ ] A more comprehensive text editor for flowchart notes
- [ ] A more verbose coloring system handling more codes, themes, etc.

## Application Setup 

Flowchart Maker was tested on Windows and WSL (Ubuntu). The commands below might not match your system exactly.

1. Python (3.12+)
2. Docker Desktop
3. WSL Packages
    - libmariadb-dev
    - build-essential
    - python3-dev
4. Python Packages
   - Flask (3.1.0)
   - Flask-CORS (5.0.0)
   - Gunicorn (26.0.0)
   - MariaDB (1.1.11)
   - Python-Dotenv (1.2.2)

### 1. Install Python 3.12

Get Python on WSL.

```bash
sudo apt update
```

```bash
sudo apt install python3.12 python3.12-venv python3.12-dev python3-pip -y
```

### 2. Install Docker Desktop

Get Docker Desktop and link it to WSL.

- Download Docker Desktop at https://www.docker.com/products/docker-desktop/.
- Open Docker Desktop
- Go to Settings
- Find WSL Integration
- Enable `Enable integration with my default WSL distro`
- Enable `Ubuntu` under `Enable integration with additional distros`

### 3. Install WSL Packages

Gets MariaDB/MySQL development libraries, C/C++ compilation tools, and Python development headers required by certain Python packages.

```bash
sudo apt update
```

```bash
sudo apt install -y libmariadb-dev build-essential python3-dev
```

### 4. Install Python Packages

Crate a virtual environment, activate it, and install the requirements.

```bash
python3 -m venv .venv
```

```bash
source .venv/bin/activate
```

```bash
pip install -r requirements.txt
```

## Application Execution

### Building and Running

Creates the image.

```bash
docker build -t flowchart-maker .
```

Starts the container.

```bash
docker run --name flowchart-test -p 8080:8080 --env-file .env flowchart-maker
```

### Stopping and Removing 

Stops the container.

```bash
docker stop flowchart-test
```

Removes the container.

```bash
docker rm flowchart-test
```

Executes the 2 commands above in the following order: stop, remove. Run this in Bash.

```bash
./scripts/end.sh 
```

### Restarting

Executes the 4 commands above in the following order: stop, remove, build, and run. Run this in Bash.

```bash
./scripts/update.sh 
```

## Adding New Year Flowchart

Creates a new year folder under templates with duplicated files from the most recent year that have their years updated. This should be run before the start of every academic year so the flowchart can be updated.

```bash
python3 py/year.py
```
