import { createRouter, createWebHistory } from 'vue-router';
import Results from './components/Results.vue';
import QueueQuestions from './components/QueueQuestionsFrame.vue';
import BookDetails from './components/BookDetails.vue';

const routes = [
    {
        path: '/',
        name: 'Results',
        component: Results,
    },
    {
        path: '/bookDetails/:bookId',
        name: 'BookDetails',
        component: BookDetails,
    },
    {
        path: '/questions',
        name: 'questions',
        component: QueueQuestions,
    },
]

const router = createRouter({
    history: createWebHistory(), //adds history to spa 
    routes,
});


export default router;

