import { createContext, useContext, useState } from 'react';
// React: createContext, useContext, useState — локальное состояние, эффекты и мемоизация
//    компонента

const inviteContext = createContext();

/**
 * Вспомогательная функция: register use.
 *
 * @returns {void}
 */
export const useRegister = () => useContext(inviteContext);

/**
 * Провайдер контекста приглашения.
 *
 * @param {object} props
 * @param {object} [props.children]
 * @returns {JSX.Element}
 */
export function InviteProvider({children}){
    const [invite, setInvite] = useState('')

    return (
        <inviteContext.Provider value={{invite,setInvite}}>
            {children}
        </inviteContext.Provider>
    );
}