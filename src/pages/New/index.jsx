import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import api from '../../services/api';
import camera from '../../assets/camera.svg';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import './styles.css';

export function New(){
    const [thumbnail, setThumbnail] = useState(null);

    const preview = useMemo(() => {
        return thumbnail ? URL.createObjectURL(thumbnail): null;
    }, [thumbnail])

    const newSchema = z.object({
      thumbnail: z
        .any()
        .refine((file) => file instanceof File, 'Selecione uma imagem.')
        .refine((file) => file instanceof File && file.type?.startsWith('image/'), 'Envie um arquivo de imagem.'),
      company: z
        .string({ required_error: 'Informe o nome da empresa.' })
        .min(2, 'Informe o nome da empresa.'),
      techs: z
        .string({ required_error: 'Informe ao menos uma tecnologia.' })
        .min(2, 'Informe ao menos uma tecnologia.'),
      price: z
        .string()
        .optional()
        .refine((v) => v === undefined || v === '' || !Number.isNaN(Number(v)), 'Informe um valor numérico válido.'),
    });

    const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm({
      resolver: zodResolver(newSchema),
      defaultValues: { company: '', techs: '', price: '' },
    });

    const navigate = useNavigate();

    async function onSubmit({ company, techs, price }){
        const data = new FormData();
        const user_id = localStorage.getItem('user');

        // thumbnail vem do estado (mantido para preview) e do RHF via setValue
        data.append('thumbnail', thumbnail);
        data.append('company', company);
        data.append('techs', techs);
        data.append('price', price ?? '');

        await api.post('/spots', data, {
            headers: { user_id }
        })

        navigate('/dashboard');
    }

    return(
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <label 
                id="thumbnail"
                style={{ backgroundImage: `url(${preview})`}}
                className={thumbnail ? 'has-thumbnail' : ''}
            >
            <input type="file" 
            onChange={event => {
              const file = event.target.files?.[0];
              setThumbnail(file || null);
              setValue('thumbnail', file, { shouldValidate: true });
            }} />    
            <img src={camera} alt="Select img" />
            </label>
            {errors.thumbnail && (
              <small style={{ color: 'red', display: 'block', marginTop: 4 }}>
                {errors.thumbnail.message}
              </small>
            )}
            
            <label htmlFor="company">*EMPRESA</label>
            <input type="text" 
             id='company'
             placeholder='Sua empresa incrível'
             {...register('company')}
             aria-invalid={!!errors.company}
            />
            {errors.company && (
              <small style={{ color: 'red', display: 'block', marginTop: 4 }}>
                {errors.company.message}
              </small>
            )}

            <label htmlFor="techs">*TECNOLOGIAS (separadas por vírgula)</label>
            <input type="text" 
             id='techs'
             placeholder='Quais tecnologias usam?'
             {...register('techs')}
             aria-invalid={!!errors.techs}
            />
            {errors.techs && (
              <small style={{ color: 'red', display: 'block', marginTop: 4 }}>
                {errors.techs.message}
              </small>
            )}

            <label htmlFor="price">*VALOR DA DIÁRIA 
                (em branco para GRATUITO) </label>
            <input type="text" 
             id='price'
             placeholder='Valor cobrado por dia'
             {...register('price')}
             aria-invalid={!!errors.price}
            />    
            {errors.price && (
              <small style={{ color: 'red', display: 'block', marginTop: 4 }}>
                {errors.price.message}
              </small>
            )}

             <button type='submit' className='btn' disabled={isSubmitting}>Cadastrar</button>
        </form>
    )
  }