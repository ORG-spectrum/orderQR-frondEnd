import { useEffect, useState } from 'react'

// Devuelve la hora actual y se actualiza cada cierto tiempo
export function useNow(intervaloMs = 60000) {
    const [ahora, setAhora] = useState(() => Date.now())
    useEffect(() => {
        const id = setInterval(() => setAhora(Date.now()), intervaloMs)
        return () => clearInterval(id)
    }, [intervaloMs])
    return ahora
}