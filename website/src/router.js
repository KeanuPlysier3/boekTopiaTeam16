import { createRouter, createWebHistory } from 'vue-router';
import Results from './components/Results.vue';
import QueueQuestions from './components/QueueQuestionsFrame.vue';
import BookDetails from './components/BookDetails.vue';
import QueueGameFrame from './components/QueueGameFrame.vue';
import QueueStatus from './components/QueueStatus.vue';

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
        component: QueueGameFrame,
    },
    { path: '/status', name: 'status', component: QueueStatus },
]

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL), //adds history to spa 
    routes,
});


export default router;

