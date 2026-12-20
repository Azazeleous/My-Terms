_azazel_complete(){ local cur="${COMP_WORDS[COMP_CWORD]}"; COMPREPLY=( $(compgen -W 'help status library polyglot relays sync ai browser sentinel' -- "$cur") ); }
complete -F _azazel_complete azazel
