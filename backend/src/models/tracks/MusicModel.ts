import { WhereOptions } from 'sequelize';
import SequelizeDJ from '../../database/models/SequelizeDJ';
import SequelizeMusic from '../../database/models/SequelizeMusic';
import SequelizeVote from '../../database/models/SequelizeVote';
import { IMusicWithDJAndVotes } from '../../interfaces/musics/IMusic';
import {
  CreateMusicData,
  MusicCountQuery,
  MusicQuery,
  UpdateMusicData,
} from '../../types/tracks/Track';
import { TransactionOptions } from '../../types/database/TransactionOptions';

// Classe responsável pelo modelo de música
export default class MusicModel {
  private musicModel = SequelizeMusic; // Instância do modelo de música

  private voteModel = SequelizeVote; // Instância do modelo de voto

  private djModel = SequelizeDJ; // Instância do modelo de DJ

  // Método para criar uma música
  async create( data: CreateMusicData, options: TransactionOptions ) {
    const { cover, name, artists, musicURI, djId, trackId } = data; // Destruturação dos dados
    // Cria uma música
    const response = await this.musicModel.create( {
      cover,
      name,
      artists,
      musicURI,
      djId,
      trackId,
    }, options );
    return response.get(); // Retorna a música criada
  }

  // Método para buscar todas as músicas
  async findAll( where?: MusicQuery, options?: TransactionOptions ) {
    // Verifica se existem opções de transação ou de busca e busca todas as músicas
    const musics = where ? options ? await this.musicModel.findAll( {
      where: { ...where },
      include: [ {
        model: this.djModel,
        as: 'dj',
      },
      {
        model: this.voteModel,
        as: 'votes',
      } ], ...options,
    } )
      : await this.musicModel.findAll( {
        where: { ...where },
        include: [ {
          model: this.djModel,
          as: 'dj',
        },
        {
          model: this.voteModel,
          as: 'votes',
        } ],
      } ) : options ? await this.musicModel.findAll( {
      include: [ {
        model: this.djModel,
        as: 'dj',
      },
      {
        model: this.voteModel,
        as: 'votes',
      } ], ...options,
    } ) : await this.musicModel.findAll( {
      include: [ {
        model: this.djModel,
        as: 'dj',
      },
      {
        model: this.voteModel,
        as: 'votes',
      } ],
    } );
    return musics.map( music => music.toJSON() ) as IMusicWithDJAndVotes[]; // Retorna as músicas encontradas
  }

  // Método para buscar uma música
  async findOne( where: MusicQuery, options?: TransactionOptions ) {
    // Verifica se existem opções de transação e busca uma música
    const music = options ? await this.musicModel.findOne( {
      where: { ...where },
      include: [ {
        model: this.djModel,
        as: 'dj',
      },
      {
        model: this.voteModel,
        as: 'votes',
      } ], ...options,
    } ) : await this.musicModel.findOne( {
      where: { ...where },
      include: [ {
        model: this.djModel,
        as: 'dj',
      },
      {
        model: this.voteModel,
        as: 'votes',
      } ],
    } );
    return music?.toJSON() as IMusicWithDJAndVotes; // Retorna a música encontrada
  }

  // Método para contar músicas
  async count( where: MusicCountQuery, options?: TransactionOptions ) {
    // Verifica se existem opções de transação e conta as músicas
    const count = options ?
      await this.musicModel.count( { where: { ...where }, ...options } ) :
      await this.musicModel.count( { where: { ...where } } );
    return count; // Retorna a contagem
  }

  // Método para atualizar uma música
  async update( data: UpdateMusicData, where: { id: number }, options: TransactionOptions ) {
    const response = await this.musicModel.update( data, { where, ...options } ); // Atualiza uma música
    return response; // Retorna a resposta
  }

  // Método para deletar uma música
  async delete( where: WhereOptions, options: TransactionOptions ) {
    const response = await this.musicModel.destroy( { where, ...options } ); // Deleta uma música
    return response; // Retorna a resposta
  }
}