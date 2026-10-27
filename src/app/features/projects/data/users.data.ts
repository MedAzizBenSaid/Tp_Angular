import { User } from '../models/user.model';

export const USERS: User[] =[
    { 
        id: 1,
        name: 'Amira Ben Salah',
        email: 'amira@taskflow.tn',
        role: 'Développeur',
        active: true 
    },

    {   
        id: 2,
        name: 'Ahmed Ben Salah',
        email: 'ahmed@taskflow.tn',
        role: 'Designer',
        active: true
    },
    {
        id: 3,
        name: 'Sami Ben Salah',
        email: 'sami@taskflow.tn',
        role: 'Chef de projet',
        active: true
    },
    {
        id: 4,
        name: 'Sana Ben Salah',
        email: 'sana@taskflow.tn',
        role: 'Testeur',
        active: true
    },
    {
        id: 5,
        name: 'Ben Said Mohamed Aziz',
        email: 'Bensaidmohamedaziz1@gmail.com',
        role: 'Chef de projet',
        active: false
    }
];