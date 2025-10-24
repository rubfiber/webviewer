#!/bin/bash

function confirm_action {
  read -r -p "$1" response
  case "$response" in
      [yY][eE][sS]|[yY])
         if [[ ${#$@} -eq 2 ]]; then
           eval '$2'
           elif [[ ${#$@} -eq 3 ]]; then
             eval '$2'
             eval '$3'
           elif [[ ${#$@} -eq 4 ]]; then
             eval '$2'
             eval '$3'
             eval '$4'
         fi
          ;;
      *)
  esac
}

if (( EUID != 0 )); then
      echo -e "\e[31m Not running root. \e[0m"
     exit
     #check package manager
  else
  if [[ $(command -v dnf) ]]; then
     echo "dnf detected"
     if [[ ! $(rpm -q pip) ]]; then
       confirm_action "pip is not installed. Should I install it? [y/N]" sudo dnf upgrade sudo dnf update sudo dnf install pip
       fi
     elif [[ $(command -v apt) ]]; then
       echo "apt detected"
       if [[ ! $(dpkg -s pip &>/dev/null) ]]; then
               confirm_action "pip is not installed. Should I install it? [y/N]" sudo apt upgrade sudo apt update sudo and install pip
       fi
  fi
fi
sudo -u nonrootuser bash -c '
  pip install --upgrade pip
  pip install beautifulsoup4'
