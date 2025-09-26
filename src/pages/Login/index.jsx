import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

export function Login(){
    const loginSchema = z.object({
      email: z
        .string({ required_error: 'E-mail é obrigatório.' })
        .email('Informe um e-mail válido.'),
    });

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
      resolver: zodResolver(loginSchema),
      defaultValues: { email: '' },
    });
    const navigate = useNavigate();

    async function onSubmit({ email }){
        const response = await api.post('/session', { email });

        const { _id } = response.data;
        console.log(_id);
        localStorage.setItem('user', _id);

        navigate('/dashboard');

    }

    return(
        <>
        <p>
            Ofereça <strong>spots</strong> para programadores e encontre <strong>talentos</strong> para sua empresa
        </p>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <label htmlFor="email">*E-mail</label>
            <input 
                id="email"
                type="email"
                placeholder="Seu melhor e-mail"
                {...register('email')}
                aria-invalid={!!errors.email}
            />
            {errors.email && (
              <small style={{ color: 'red', display: 'block', marginTop: 4 }}>
                {errors.email.message}
              </small>
            )}
            <button className='btn' type='submit' disabled={isSubmitting}>Entrar</button>
        </form>
        </>
    )
}
