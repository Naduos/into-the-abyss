#!/bin/sh
# Loescht Bilder im Ordner bilder/ (Screenshots fuer den Chat), die aelter als 2 Tage sind.
find /home/claude/dev/bilder -type f -mtime +1 -delete 2>/dev/null
find /home/claude/dev/bilder -mindepth 1 -type d -empty -delete 2>/dev/null
exit 0
