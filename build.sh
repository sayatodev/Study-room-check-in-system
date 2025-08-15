build_start=$(date)
printf 'Starting build on %s' "$build_start"
printf "\n-- Building backend server --\n" && cd backend && yarn tsc && printf "\n-- Fin. building backend server --\n" & printf "\n-- Building frontend site --\n" && cd frontend && yarn build && printf "\n-- Fin. building frontend server --\n" && printf '# do not edit\nlast built: %s' "$build_start" > record.txt
