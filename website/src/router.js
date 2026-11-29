import { createRouter, createWebHistory } from 'vue-router';
import Results from './components/Results.vue';
import QueueQuestions from './components/QueueQuestionsFrame.vue';
import BookDetails from './components/BookDetails.vue';
import QueueGame from './components/QueueGame.vue';

const routes = [
    {
        path: '/',
        name: 'results',
        component: Results,
    },
    {
        path: '/bookDetails/:bookId',
        name: 'bookDetails',
        component: BookDetails,
    },
    {
        path: '/questions',
        name: 'questions',
        component: QueueQuestions,
    },
    {
        path: '/game',
        name: 'game',
        component: QueueGame,
    },
]

const router = createRouter({
    history: createWebHistory(), //adds history to spa 
    routes,
});


export default router;

